import { useEffect,useState } from "react";

const API="http://localhost:3000/api";

export default function ProxyBidToggle(){

  const [enabled,setEnabled]=useState(false);

  useEffect(()=>{
    fetch(API+"/settings/proxy_bid_enabled")
    .then(r=>r.json())
    .then(d=>{
      if(d?.value==="true") setEnabled(true);
    });
  },[]);

  const toggle=async()=>{

    const v=!enabled;

    await fetch(API+"/settings/proxy_bid_enabled",{
      method:"PUT",
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({value:String(v)})
    });

    setEnabled(v);
  };

  return (
    <button onClick={toggle}>
      ProxyBid : {enabled ? "ON":"OFF"}
    </button>
  );

}