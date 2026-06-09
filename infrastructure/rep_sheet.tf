resource "dokku_app" "rep_sheet_api" {
  app_name = "rep-sheet"

  domains = ["api.${var.domain}"]

  config = {
    DOKKU_APP_TYPE         = "dockerfile"
    DOKKU_DOCKERFILE_PATH  = "backend/Dockerfile"
    DJANGO_SETTINGS_MODULE = "rep_sheet.settings.production"
    ALLOWED_HOSTS          = "api.${var.domain}"
    BASE_URL               = "https://api.${var.domain}"
    AWS_ACCESS_KEY_ID      = "var.aws_access_key_id"
    AWS_SECRET_ACCESS_KEY  = "var.aws_secret_access_key"

    SMTP_PASS = aws_iam_access_key.access_key.ses_smtp_password_v4
    SMTP_USER = aws_iam_access_key.access_key.id
    SMTP_PORT = "587"
    SMTP_HOST = "email-smtp.${var.aws_region}.amazonaws.com"

    SECRET_KEY = var.secret_key
  }

  ports = {
    80 = {
      scheme         = "http"
      container_port = 8000
    }
  }

  deploy = {
    type           = "git_repository"
    git_repository = var.git_repository
  }
}

resource "dokku_plugin" "rep_sheet_postgres" {
  name = "postgres"
  url  = "https://github.com/dokku/dokku-postgres.git"
}

resource "dokku_postgres" "rep_sheet_main_db" {
  service_name = "rep-sheet-db"
  image        = "postgres:17.5"

  depends_on = [
    dokku_plugin.rep_sheet_postgres
  ]
}

resource "dokku_postgres_link" "rep_sheet_api_db_link" {
  app_name     = dokku_app.rep_sheet_api.app_name
  service_name = dokku_postgres.rep_sheet_main_db.service_name
  alias        = "DATABASE"

  depends_on = [
    dokku_plugin.rep_sheet_postgres
  ]
}

output "git-remote" {
  value       = "dokku@${var.hosting_domain}:${dokku_app.rep_sheet_api.app_name}"
  description = "Git remote"
  depends_on  = []
}

resource "dokku_plugin" "rep_sheet_letsencrypt" {
  name = "letsencrypt"
  url  = "https://github.com/dokku/dokku-letsencrypt.git"
}

resource "dokku_letsencrypt" "rep_sheet_api" {
  app_name = dokku_app.rep_sheet_api.app_name
  email    = var.email

  depends_on = [
    dokku_app.rep_sheet_api,
    dokku_plugin.rep_sheet_letsencrypt
  ]
}
