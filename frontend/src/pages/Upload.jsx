import { useState } from "react";
import { uploadApplicant } from "../services/api";

export default function Upload() {
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) return setMsg("Select a PDF file");
    const fd = new FormData();
    fd.append("name", name);
    fd.append("resume", file);
    try {
      const res = await uploadApplicant(fd);
      setMsg("Uploaded: " + res.data.applicant.name);
    } catch (err) {
      setMsg("Upload failed: " + err.message);
    }
  };

  return (
    <div className="p-8">
      <h2>Upload Applicant (PDF)</h2>
      <form onSubmit={handleSubmit}>
        <input value={name} onChange={e=>setName(e.target.value)} placeholder="Name" />
        <input type="file" accept="application/pdf" onChange={e=>setFile(e.target.files[0])} />
        <button type="submit">Upload</button>
      </form>
      <p>{msg}</p>
    </div>
  );
}
