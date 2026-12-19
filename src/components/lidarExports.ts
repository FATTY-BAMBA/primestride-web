// Cell centres of the 240 m Twin Peaks extract, counted from its southwest corner.
// Each value is the median ground elevation of one cell, or null for no ground returns.
const firstEasting = 548643;
const firstNorthing = 4178587;
const step = 2;
const count = 120;
const length = step * (count - 1);
type Samples = readonly (number | null)[];

function sectionNorthing(row: number, values: Samples) {
  if (!Number.isInteger(row) || row < 0 || row >= count || values.length !== count ||
      values.some(z => z !== null && !Number.isFinite(z))) {
    throw new RangeError("Invalid Twin Peaks section");
  }
  return firstNorthing + step * row;
}

export function sectionCsv(row: number, values: Samples): string {
  const north = sectionNorthing(row, values);
  const rows = values.map((z, i) => [
    step * i, firstEasting + step * i, north, z?.toFixed(2) ?? "",
    z === null ? "no_ground_return" : "median_ground", 32610,
  ].join(","));
  return [
    "offset_m,easting_m,northing_m,elevation_navd88_m,status,horizontal_epsg",
    ...rows, "",
  ].join("\r\n");
}

// ASCII DXF. Keep world coordinates on the trace, and draw the profile as a
// translated block nearby. Its local coordinates are (offset, elevation) in metres.
export function sectionDxf(row: number, values: Samples): string {
  const north = sectionNorthing(row, values);
  const valid = values.filter((z): z is number => z !== null);
  const low = valid.length ? Math.floor(Math.min(...valid) / 10) * 10 : 190;
  const high = valid.length ? Math.max(low + 10, Math.ceil(Math.max(...valid) / 10) * 10) : 280;
  const block = "SECTION_" + north;
  const parts: (string | number)[] = [];
  const add = (...tags: (string | number)[]) => { parts.push(...tags); };
  const layers: Record<string, number> = {
    "0": 7, GROUND_3D: 3, PROFILE_2D: 4, GRID: 8, NOTES: 7, GAPS: 1,
  };
  function text(x: number, y: number, label: string, height = 2.3) {
    add(0,"TEXT",8,"NOTES",10,x,20,y,30,0,40,height,1,label);
  }
  function line(x1: number, y1: number, x2: number, y2: number, layer = "GRID") {
    add(0,"LINE",8,layer,10,x1,20,y1,30,0,11,x2,21,y2,31,0);
  }
  function trace(world: boolean) {
    const layer = world ? "GROUND_3D" : "PROFILE_2D";
    for (let i = 0; i < values.length;) {
      if (values[i] === null) { i++; continue; }
      const start = i;
      while (i < values.length && values[i] !== null) i++;
      const isolated = i === start + 1;
      if (!isolated) add(0,"POLYLINE",8,layer,66,1,10,0,20,0,30,0,70,world ? 8 : 0);
      for (let j = start; j < i; j++) {
        const z = values[j]!.toFixed(2);
        add(0,isolated ? "POINT" : "VERTEX",8,layer,10,step*j + (world ? firstEasting : 0),
          20,world ? north : z,30,world ? z : 0);
        if (!isolated) add(70,world ? 32 : 0);
      }
      if (!isolated) add(0,"SEQEND",8,layer);
    }
  }
  const insertY = north - 32 - high;
  const minX = firstEasting - 18, minY = insertY + low - 19;
  const maxX = firstEasting + length + 10, maxY = north + 22;

  add(0,"SECTION",2,"HEADER",9,"$ACADVER",1,"AC1009",9,"$INSUNITS",70,6,
    9,"$EXTMIN",10,minX,20,minY,30,0,9,"$EXTMAX",10,maxX,20,maxY,30,high,0,"ENDSEC");
  add(0,"SECTION",2,"TABLES",0,"TABLE",2,"LTYPE",70,1,
    0,"LTYPE",2,"CONTINUOUS",70,0,3,"Solid line",72,65,73,0,40,0,0,"ENDTAB");
  add(0,"TABLE",2,"LAYER",70,Object.keys(layers).length);
  for (const [name, color] of Object.entries(layers)) {
    add(0,"LAYER",2,name,70,0,62,color,6,"CONTINUOUS");
  }
  add(0,"ENDTAB",0,"ENDSEC");
  add(0,"SECTION",2,"BLOCKS",0,"BLOCK",8,"0",2,block,70,0,10,0,20,0,30,0,3,block);
  text(0, high + 10, "WEST TO EAST   /   GROUND PROFILE   /   H:V 1:1", 3.2);
  text(0, high + 4, "Y = NAVD88 elevation (m)    |    X = distance east from first cell centre (m)");
  for (let z = low; z <= high; z += 10) {
    line(0, z, length, z);
    text(-10, z - 1, String(z));
  }
  for (let x = 0; x <= length; x += 20) {
    line(x, low, x, high);
    text(x - 1, low - 6, String(x));
  }
  line(length, low, length, high);
  text(length - 3, low - 6, String(length));
  values.forEach((z, i) => {
    if (z === null) line(i*step, low, i*step, low - 2, "GAPS");
  });
  trace(false);
  text(0, low - 11, "2 m cells, median class 2 elevation. Red ticks mark missing ground samples.");
  text(0, low - 16, "PrimeStride AI   /   USGS 3DEP, 2023, EPT levels 0-8   /   Demonstration only. Check survey control before use.", 2);
  add(0,"ENDBLK",8,"0",0,"ENDSEC");
  add(0,"SECTION",2,"ENTITIES");
  text(firstEasting, north + 13, "TWIN PEAKS   /   SAN FRANCISCO   /   3D GROUND TRACE", 3.4);
  text(firstEasting, north + 6, "WGS 84 / UTM 10N (EPSG:32610)    |    N " + north +
    " m    |    E " + firstEasting + " to " + (firstEasting + length) + " m");
  trace(true);
  add(0,"INSERT",8,"PROFILE_2D",2,block,10,firstEasting,20,insertY,30,0);
  add(0,"ENDSEC",0,"EOF");
  return parts.join("\r\n") + "\r\n";
}
