import { useState, useEffect } from 'react'
import axios from 'axios'

function App() {

  const API_URL = "https://mern-notes-backend-dech.onrender.com";
  // --- STATES ---
  const [notes, setNotes] = useState([]);
  const [token, setToken] = useState(localStorage.getItem('token') || null);
  const [isRegistering, setIsRegistering] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingNote, setEditingNote] = useState(null);
  const [editData, setEditData] = useState({ title: '', content: '' });

  // --- CONFIG ---
  // This sends our "Digital Wristband" (Token) to the server
  const authConfig = {
    headers: { 'x-auth-token': token }
  };

  // --- LOGIC FUNCTIONS ---
  const fetchNotes = async () => {
    if (!token) return;
    try {
      const response = await axios.get(`${API_URL}/api/notes`, authConfig);
      setNotes(response.data);
    } catch (error) {
      if (error.response?.status === 401) handleLogout();
    }
  };

  useEffect(() => {
    fetchNotes();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    const email = e.target.email.value;
    const password = e.target.password.value;
    const endpoint = isRegistering ? 'register' : 'login';

    try {
      const res = await axios.post(`${API_URL}/api/auth/${endpoint}`, { email, password });
      if (!isRegistering) {
        setToken(res.data.token);
        localStorage.setItem('token', res.data.token);
      } else {
        alert("Account created! You can now login.");
        setIsRegistering(false);
      }
    } catch (err) {
      alert(err.response?.data?.message || "Auth Error");
    }
  };

  const handleLogout = () => {
    setToken(null);
    localStorage.removeItem('token');
    setNotes([]);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    const title = e.target.title.value;
    const content = e.target.content.value;
    try {
      await axios.post(`${API_URL}/api/notes`, { title, content }, authConfig);
      e.target.reset();
      fetchNotes();
    } catch (err) { console.error(err); }
  };

  const handleUpdate = async (id) => {
    try {
      await axios.put(`${API_URL}/api/notes/${id}`, editData, authConfig);
      setEditingNote(null);
      fetchNotes();
    } catch (err) { console.error(err); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure?")) {
      try {
        await axios.delete(`${API_URL}/api/notes/${id}`, authConfig);
        fetchNotes();
      } catch (err) { console.error(err); }
    }
  };

  // --- UI: LOGIN / REGISTER SCREEN ---
  if (!token) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#f0f2f5' }}>
        <div style={{ background: '#fff', padding: '40px', borderRadius: '12px', boxShadow: '0 8px 24px rgba(0,0,0,0.1)', width: '100%', maxWidth: '400px' }}>
          <h2 style={{ textAlign: 'center', color: '#333' }}>{isRegistering ? 'Create Account' : 'Welcome Back'}</h2>
          <form onSubmit={handleAuth} style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
            <input name="email" type="email" placeholder="Email" required style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }} />
            <input name="password" type="password" placeholder="Password" required style={{ padding: '12px', borderRadius: '6px', border: '1px solid #ddd' }} />
            <button type="submit" style={{ padding: '12px', background: '#007bff', color: '#fff', border: 'none', borderRadius: '6px', fontWeight: 'bold', cursor: 'pointer' }}>
              {isRegistering ? 'Sign Up' : 'Login'}
            </button>
          </form>
          <p onClick={() => setIsRegistering(!isRegistering)} style={{ textAlign: 'center', marginTop: '20px', color: '#007bff', cursor: 'pointer' }}>
            {isRegistering ? 'Already have an account? Login' : 'New user? Register here'}
          </p>
        </div>
      </div>
    );
  }

  // --- UI: MAIN APP SCREEN ---
  return (
    <div style={{ padding: '40px', maxWidth: '1100px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <h1 style={{ color: '#2c3e50' }}>My Secure Notes 🔒</h1>
        <button onClick={handleLogout} style={{ padding: '8px 16px', background: '#e74c3c', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>Logout</button>
      </header>

      {/* CREATE FORM */}
      <div style={{ background: '#fff', padding: '20px', borderRadius: '10px', boxShadow: '0 2px 10px rgba(0,0,0,0.05)', marginBottom: '30px' }}>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <input name="title" placeholder="Note Title" required style={{ padding: '10px', borderRadius: '4px', border: '1px solid #eee' }} />
          <textarea name="content" placeholder="Write something..." required style={{ padding: '10px', borderRadius: '4px', border: '1px solid #eee', minHeight: '60px' }} />
          <button type="submit" style={{ padding: '10px', background: '#2ecc71', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontWeight: 'bold' }}>Add Note</button>
        </form>
      </div>

      {/* SEARCH BAR */}
      <input 
        type="text" 
        placeholder="🔍 Search titles..." 
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
        style={{ width: '100%', padding: '12px', marginBottom: '25px', borderRadius: '25px', border: '1px solid #ddd', boxSizing: 'border-box' }}
      />

      {/* NOTES GRID */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '20px' }}>
        {notes
          .filter(n => n.title.toLowerCase().includes(searchTerm.toLowerCase()))
          .map(note => (
            <div key={note._id} style={{ background: '#fff3bf', padding: '20px', borderRadius: '10px', boxShadow: '0 4px 6px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              
              {editingNote === note._id ? (
                /* EDIT MODE */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  <input value={editData.title} onChange={(e) => setEditData({...editData, title: e.target.value})} style={{ padding: '8px' }} />
                  <textarea value={editData.content} onChange={(e) => setEditData({...editData, content: e.target.value})} style={{ padding: '8px' }} />
                  <div style={{ display: 'flex', gap: '5px' }}>
                    <button onClick={() => handleUpdate(note._id)} style={{ flex: 1, background: '#27ae60', color: 'white', border: 'none', padding: '8px', borderRadius: '4px' }}>Save</button>
                    <button onClick={() => setEditingNote(null)} style={{ flex: 1, background: '#95a5a6', color: 'white', border: 'none', padding: '8px', borderRadius: '4px' }}>Cancel</button>
                  </div>
                </div>
              ) : (
                /* VIEW MODE */
                <>
                  <div>
                    <h3 style={{ margin: '0 0 10px 0', borderBottom: '1px solid rgba(0,0,0,0.1)' }}>{note.title}</h3>
                    <p style={{ color: '#34495e', lineHeight: '1.5' }}>{note.content}</p>
                  </div>
                  <div style={{ textAlign: 'right', marginTop: '15px' }}>
                    <button onClick={() => { setEditingNote(note._id); setEditData({title: note.title, content: note.content}) }} style={{ background: 'none', border: 'none', color: '#3498db', cursor: 'pointer', fontWeight: 'bold', marginRight: '10px' }}>Edit</button>
                    <button onClick={() => handleDelete(note._id)} style={{ background: 'none', border: 'none', color: '#e74c3c', cursor: 'pointer', fontWeight: 'bold' }}>Delete</button>
                  </div>
                </>
              )}
            </div>
          ))}
      </div>
    </div>
  );
}

export default App;