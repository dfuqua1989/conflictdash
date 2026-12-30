import React from "react";
import Dashboard from "../../src/components/WorldConflictDebrief.jsx";
// Review copy only: there is no server here, so any password opens the photo.
import photo from "../../public/restricted-file.jpg";
const realFetch=window.fetch.bind(window);
window.fetch=(u,o)=>u==="/api/restricted"?Promise.resolve(new Response(JSON.stringify({photo,alt:"A tabby and white cat looks out of a car window while the person holding it stares at the camera",caption:"Subject: one (1) cat, plus hostage. Threat level: severe before breakfast."}),{status:200})):realFetch(u,o);
window.ReactDOM.createRoot(document.getElementById("root")).render(React.createElement(Dashboard));
