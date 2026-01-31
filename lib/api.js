const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3000"

export async function apiRequest(endpoint, options = {}) {
  const url = `${API_URL}${endpoint}`

  const token = localStorage.getItem("token")
  const headers = {
    "Content-Type": "application/json",
    ...options.headers,
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  const data = await response.json()

  if (!response.ok) {
    throw new Error(data.error || "Something went wrong")
  }

  return data
}
