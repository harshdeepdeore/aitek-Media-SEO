// Client-side fetch for admin screens: an expired session sends the user to login.

export async function adminFetch(input: string, init?: RequestInit): Promise<Response> {
  const response = await fetch(input, init);
  if (response.status === 401) {
    window.location.assign("/admin/login");
  }
  return response;
}
