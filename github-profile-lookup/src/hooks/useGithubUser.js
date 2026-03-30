// ——— Extract Fetch Logic —————

import { useState } from "react";

export function useGithubUser() {
  const [userData, setUserData] = useState(null);
  const [status, setStatus] = useState({ msg: "", type: "info" });
  const [loading, setLoading] = useState(false);

  async function fetchUser(username) {
    if (!username) {
      setStatus({ msg: "Please enter a username.", type: "warn" });
      return;
    }

    setStatus({ msg: "Fetching…", type: "info" });
    setUserData(null);
    setLoading(true);

    try {
      const response = await fetch(`https://api.github.com/users/${username}`);

      if (!response.ok) {
        throw new Error(
          response.status === 404
            ? `User "${username}" not found.`
            : `GitHub API error — status: ${response.status}`,
        );
      }

      const data = await response.json();
      const {
        avatar_url,
        name,
        login,
        bio,
        public_repos,
        followers,
        following,
        html_url,
      } = data;

      setUserData({
        avatar_url,
        name,
        login,
        bio,
        public_repos,
        followers,
        following,
        html_url,
      });
      setStatus({ msg: "", type: "info" });
    } catch (err) {
      setStatus({ msg: err.message, type: "error" });
    } finally {
      setLoading(false);
    }
  }

  return { userData, status, loading, fetchUser };
}
