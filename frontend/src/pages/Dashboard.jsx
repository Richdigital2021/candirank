import { useEffect, useState } from "react";
import { getRankedApplicants } from "../services/api";

export default function Dashboard(){
  const [list, setList] = useState([]);
  useEffect(()=>{ (async ()=>{ const res = await getRankedApplicants(); setList(res.data); })(); }, []);
  return (
    <div>
      <h2>Ranked Applicants</h2>
      <table>
        <thead><tr><th>Rank</th><th>Name</th><th>Score</th><th>Skills</th></tr></thead>
        <tbody>
          {list.map(a=>(
            <tr key={a._id}><td>{a.rank}</td><td>{a.name}</td><td>{a.score}</td><td>{(a.skills||[]).join(", ")}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
