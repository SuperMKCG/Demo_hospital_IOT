//Indicadores de actualizacion
export function toast(msg, type="info"){
  const color = type==="success" ? "#16a34a" : (type==="danger"?"#ef4444": (type==="warning"?"#f59e0b":"#0ea5e9"));
  const el = document.createElement("div");
  el.textContent = msg;
  el.style.position="fixed"; el.style.right="16px"; el.style.bottom="16px";
  el.style.background=color; el.style.color="white"; el.style.padding="10px 14px"; el.style.borderRadius="10px";
  el.style.boxShadow="0 8px 24px rgba(0,0,0,.35)";
  el.style.zIndex="9999"; el.style.fontWeight="600";
  document.body.appendChild(el);
  setTimeout(()=> el.remove(), 2600);
}

//Conversion a formato JSON
export function formToJSON(form){
  const data = Object.fromEntries(new FormData(form));
  // tipos
  if(data.id_sala !== undefined) data.id_sala = Number(data.id_sala);
  if(!data.tipo) data.tipo = "ventilador";
  if(!data.estado) data.estado = "apagado";
  return data;
}

export function fillForm(form, obj){
  Object.keys(obj||{}).forEach(k => {
    if(form.elements[k]) form.elements[k].value = obj[k];
  });
}

export function clearForm(form){ form.reset(); }

