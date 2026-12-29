export const A = p => window.P?.[p] ?? p
export const products = ['Telescopic and custom boxes','Heavy duty industrial boxes','Printed boxes','PDQ trays','Die cut boxes','Corrugated rolls','Tray type boxes','Corrugated partition','Multi colour oil boxes']
  .map((name, i) => ({ name, img: `photos/product-${i}.jpeg` }))
