import { useEffect,useState } from "react";

const API="http://localhost:3000/api";

export default function MaintenanceToggle(){

  const [enabled,setEnabled]=useState(false);

  useEffect(()=>{
    fetch(API+"/settings/maintenance_mode")
    .then(r=>r.json())
    .then(d=>{
      if(d?.value==="true") setEnabled(true);
    });
  },[]);

  const toggle=async()=>{

    const v=!enabled;

    await fetch(API+"/settings/maintenance_mode",{
      method:"PUT",
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({value:String(v)})
    });

    setEnabled(v);
  };

  return (
    <button onClick={toggle}>
      Maintenance : {enabled ? "ON":"OFF"}
    </button>
  );

}