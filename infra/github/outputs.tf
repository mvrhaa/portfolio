output "site" {
  description = "Where the site is served."
  value       = "https://${github_repository_pages.site.cname}"
}

output "repository" {
  description = "The repository on GitHub."
  value       = github_repository.site.html_url
}
