provider "google" {
  project = var.project_id
  region  = var.region
}

# Enable necessary APIs
resource "google_project_service" "apis" {
  for_each = toset([
    "cloudkms.googleapis.com",
    "storage.googleapis.com",
    "run.googleapis.com",
    "aiplatform.googleapis.com",
    "iam.googleapis.com"
  ])
  service            = each.key
  disable_on_destroy = false
}

# --- Security (KMS) ---

resource "google_kms_key_ring" "keyring" {
  name     = "legal-fortress-keyring"
  location = var.region
  depends_on = [google_project_service.apis]
}

resource "google_kms_crypto_key" "cmek" {
  name            = "legal-fortress-cmek"
  key_ring        = google_kms_key_ring.keyring.id
  rotation_period = "7776000s" # 90 days

  lifecycle {
    prevent_destroy = true
  }
}

# Grant Encrypter/Decrypter roles to service agents

data "google_project" "project" {}

# Cloud Storage Service Agent
resource "google_kms_crypto_key_iam_member" "storage_sa_encrypter_decrypter" {
  crypto_key_id = google_kms_crypto_key.cmek.id
  role          = "roles/cloudkms.cryptoKeyEncrypterDecrypter"
  member        = "serviceAccount:service-${data.google_project.project.number}@gs-project-accounts.iam.gserviceaccount.com"
}

# Vertex AI Service Agent
resource "google_kms_crypto_key_iam_member" "vertex_sa_encrypter_decrypter" {
  crypto_key_id = google_kms_crypto_key.cmek.id
  role          = "roles/cloudkms.cryptoKeyEncrypterDecrypter"
  member        = "serviceAccount:service-${data.google_project.project.number}@gcp-sa-aiplatform.iam.gserviceaccount.com"
}

# Cloud Run Service Agent (Default Compute Engine SA often used, or specific Cloud Run SA)
# For Cloud Run to access the key (e.g. for env vars or volume mounts if needed, or if the app uses it)
resource "google_kms_crypto_key_iam_member" "compute_sa_encrypter_decrypter" {
  crypto_key_id = google_kms_crypto_key.cmek.id
  role          = "roles/cloudkms.cryptoKeyEncrypterDecrypter"
  member        = "serviceAccount:${data.google_project.project.number}-compute@developer.gserviceaccount.com"
}

# --- Storage ---

resource "google_storage_bucket" "chat_logs" {
  name                        = "${var.project_id}-legal-fortress-chat-logs"
  location                    = var.region
  uniform_bucket_level_access = true

  encryption {
    default_kms_key_name = google_kms_crypto_key.cmek.id
  }

  depends_on = [google_kms_crypto_key_iam_member.storage_sa_encrypter_decrypter]
}

# --- Compute (Cloud Run) ---

resource "google_cloud_run_service" "api" {
  name     = "legal-fortress-api"
  location = var.region

  template {
    spec {
      containers {
        image = "gcr.io/${var.project_id}/legal-fortress-api:latest" # Placeholder image
        
        env {
          name  = "VERTEX_AI_KEY_NAME"
          value = google_kms_crypto_key.cmek.id
        }
        env {
          name  = "PROJECT_ID"
          value = var.project_id
        }
        env {
          name  = "REGION"
          value = var.region
        }
        env {
            name = "GCS_BUCKET_NAME"
            value = google_storage_bucket.chat_logs.name
        }
      }
    }
  }

  traffic {
    percent         = 100
    latest_revision = true
  }
  
  autogenerate_revision_name = true
  depends_on = [google_project_service.apis]
}

# Make the service public (for demo purposes, restrict in prod)
data "google_iam_policy" "noauth" {
  binding {
    role = "roles/run.invoker"
    members = [
      "allUsers",
    ]
  }
}

resource "google_cloud_run_service_iam_policy" "noauth" {
  location    = google_cloud_run_service.api.location
  project     = google_cloud_run_service.api.project
  service     = google_cloud_run_service.api.name
  policy_data = data.google_iam_policy.noauth.policy_data
}
