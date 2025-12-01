"use client";
import { useState, useEffect } from "react";
import * as api from "@/lib/api";

interface Email {
  id: string;
  email: string;
}

interface Photo {
  id: string;
  title: string;
  description: string;
  filename: string;
}

export default function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginErr, setLoginErr] = useState("");

  const [emails, setEmails] = useState<Email[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [emailErr, setEmailErr] = useState("");
  const [editingEmail, setEditingEmail] = useState<Email | null>(null);
  const [editEmailVal, setEditEmailVal] = useState("");

  const [photos, setPhotos] = useState<Photo[]>([]);
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("adminToken");
    if (token) setToken(token);
  }, []);

  useEffect(() => {
    if (token) refresh();
  }, [token]);

  async function refresh() {
    try {
      const emails = await api.getWhitelist(token!);
      const photos = await api.fetchPhotos();
      setEmails(emails);
      setPhotos(photos);
    } catch {
      // token expired
      logout();
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginErr("");
    try {
      const { token } = await api.login(username, password);
      localStorage.setItem("adminToken", token);
      setToken(token);
      // console.log("logged in", token);
    } catch {
      setLoginErr("Wrong username or password");
    }
  }

  function logout() {
    localStorage.removeItem("adminToken");
    setToken(null);
    setUsername("");
    setPassword("");
  }

  async function addEmail(e: React.FormEvent) {
    e.preventDefault();
    setEmailErr("");
    try {
      await api.addToWhitelist(newEmail, token!);
      setNewEmail("");
      refresh();
    } catch (err: any) {
      setEmailErr(err.message);
    }
  }

  async function removeEmail(id: string) {
    await api.removeFromWhitelist(id, token!);
    refresh();
  }

  async function saveEmail() {
    if (!editingEmail) return;
    setEmailErr("");
    try {
      await api.updateWhitelistEmail(editingEmail.id, editEmailVal, token!);
      setEditingEmail(null);
      refresh();
    } catch (err: any) {
      setEmailErr(err.message);
    }
  }

  async function delPhoto(id: string) {
    if (!confirm("Delete this photo?")) return;
    await api.deletePhoto(id, token!);
    refresh();
  }

  async function savePhoto() {
    if (!editingPhoto) return;
    await api.updatePhoto(editingPhoto.id, editTitle, editDesc, token!);
    setEditingPhoto(null);
    refresh();
  }

  // login form
  if (!token) {
    return (
      <div className="max-w-sm mx-auto">
        <h1 className="text-2xl font-bold mb-6">Admin Login</h1>
        <form onSubmit={handleLogin} className="bg-white p-6 rounded shadow">
          <div className="mb-4">
            <label className="block text-sm font-medium mb-1">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border rounded p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <div className="mb-4">
            <label className="block font-medium text-sm mb-1">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="border rounded w-full p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
          </div>
          {loginErr && (
            <p className="text-red-600 text-sm mb-3">{loginErr}</p>
          )}
          <button
            type="submit"
            className="bg-blue-600 text-white w-full py-2 rounded hover:bg-blue-700"
          >
            Login
          </button>
        </form>
      </div>
    );
  }

  // admin dashboard
  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Admin Dashboard</h1>
        <button
          onClick={logout}
          className="bg-gray-200 px-4 py-2 text-sm rounded hover:bg-gray-300"
        >
          Logout
        </button>
      </div>

      <div className="space-y-8">
        {/* whitelist */}
        <div className="bg-white p-6 rounded shadow">
          <h2 className="font-semibold text-lg mb-4">Whitelisted Emails</h2>
          <form onSubmit={addEmail} className="flex gap-2 mb-4">
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              placeholder="Add email..."
              className="flex-1 border rounded p-2"
            />
            <button
              type="submit"
              className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700"
            >
              Add
            </button>
          </form>
          {emailErr && <p className="text-red-600 text-sm mb-2">{emailErr}</p>}
          {emails.length === 0 ? (
            <p className="text-gray-500 text-sm">No emails whitelisted</p>
          ) : (
            <ul className="space-y-2">
              {emails.map((item) => (
                <li key={item.id} className="border-b py-2">
                  {editingEmail?.id === item.id ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="email"
                        value={editEmailVal}
                        onChange={(e) => setEditEmailVal(e.target.value)}
                        className="flex-1 border rounded px-2 py-1 text-sm"
                        autoFocus
                      />
                      <button onClick={saveEmail} className="text-sm text-green-600 hover:underline">
                        Save
                      </button>
                      <button onClick={() => setEditingEmail(null)} className="text-sm text-gray-500 hover:underline">
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex justify-between items-center">
                      <span>{item.email}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => { setEditingEmail(item); setEditEmailVal(item.email); }}
                          className="text-sm text-blue-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button onClick={() => removeEmail(item.id)} className="text-red-600 text-sm hover:underline">
                          Remove
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* photos */}
        <div className="bg-white rounded shadow p-6">
          <h2 className="text-lg font-semibold mb-4">Manage Photos</h2>
          {photos.length === 0 ? (
            <p className="text-sm text-gray-500">No photos uploaded</p>
          ) : (
            <ul className="space-y-3">
              {photos.map((photo) => (
                <li key={photo.id} className="border-b py-3">
                  {editingPhoto?.id === photo.id ? (
                    <div className="flex gap-3">
                      <img
                        src={api.getPhotoUrl(photo.filename)}
                        alt={photo.title}
                        className="w-16 h-16 rounded object-cover"
                      />
                      <div className="flex-1">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className="w-full border rounded text-sm px-2 py-1 mb-2"
                          autoFocus
                        />
                        <textarea
                          value={editDesc}
                          onChange={(e) => setEditDesc(e.target.value)}
                          placeholder="Description"
                          rows={2}
                          className="w-full border rounded px-2 py-1 text-sm"
                        />
                        <div className="mt-2 flex gap-2">
                          <button onClick={savePhoto} className="text-green-600 text-sm hover:underline">Save</button>
                          <button onClick={() => setEditingPhoto(null)} className="text-gray-500 text-sm hover:underline">Cancel</button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex gap-3 items-center">
                        <img
                          src={api.getPhotoUrl(photo.filename)}
                          alt={photo.title}
                          className="w-12 h-12 object-cover rounded"
                        />
                        <div>
                          <div>{photo.title}</div>
                          {photo.description && (
                            <div className="text-sm text-gray-500">{photo.description}</div>
                          )}
                        </div>
                      </div>
                      <div className="shrink-0 flex gap-2">
                        <button
                          onClick={() => { setEditingPhoto(photo); setEditTitle(photo.title); setEditDesc(photo.description || ""); }}
                          className="text-blue-600 text-sm hover:underline"
                        >
                          Edit
                        </button>
                        <button onClick={() => delPhoto(photo.id)} className="text-sm text-red-600 hover:underline">
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
