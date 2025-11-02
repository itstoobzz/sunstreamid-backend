// async function trackOrder() {
//   const trackingId = document.getElementById('trackingId').value.trim();
//   const resultDiv = document.getElementById('trackResult');
//   resultDiv.innerHTML = '';

//   if (!trackingId) {
//     alert('Please enter your tracking ID.');
//     return;
//   }

//   try {
//     const res = await fetch(`/api/track`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({ trackingId })
//     });
//     const data = await res.json();
//     if (data.ok) {
//       let html = `<h3>Status for ${trackingId}</h3><ul>`;
//       data.data.events?.forEach(e => {
//         html += `<li>${e.time} - ${e.status} - ${e.location || ''}</li>`;
//       });
//       html += '</ul>';
//       resultDiv.innerHTML = html;
//     } else {
//       resultDiv.innerHTML = `<p style="color:red;">${data.message}</p>`;
//     }
//   } catch (err) {
//     console.error(err);
//     resultDiv.innerHTML = '<p style="color:red;">Failed to fetch tracking info.</p>';
//   }
// }

// document.addEventListener('DOMContentLoaded', () => {
//     document.getElementById('trackBtn').addEventListener('click', trackOrder);
// });