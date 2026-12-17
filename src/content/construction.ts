// Each entry includes its input, output and the review that follows.
export type Film = "zhoumei" | "guangfu";
type Description = {
  name: string; title: string; meta: string; about: string;
  input: string; output: string; review: string; example: string;
};
export type ConstructionService = {
  id: string; video?: Film; en: Description; zh: Description;
};
export const services: ConstructionService[] = [
  {
    id:'aerial', video:'zhoumei',
    en:{
      name:'Aerial imagery to CAD', title:'Trace surfaces from above', meta:'Editable DXF and area tables',
      about:'Planning a resurfacing job? Mark one example of the pavement you want counted. We trace matching surfaces across the site and give each outline an ID that links it to the quantity table.',
      input:'A georeferenced aerial image, site boundary and a sample drawing showing your layer names and units.',
      output:'A layered DXF with closed outlines, a CSV area table and a PDF marking unclear edges.',
      review:'We check scale, gaps and overlaps. Where trees or shadows hide an edge, we flag it for your team.',
      example:'Explore the four courts'
    },zh:{
      name:'空拍影像轉 CAD',title:'從空拍圖描出鋪面範圍',meta:'可編輯的 DXF 圖檔與面積表',
      about:'準備估算鋪面更新數量？先圈出要計算的範圍，我們會依照範例描繪全區同類鋪面，每個輪廓都有對應的編號，可直接核對數量表。',
      input:'有坐標的正射影像、基地範圍，以及標明圖層名稱與單位的圖檔範例。',
      output:'分層的 DXF 封閉輪廓、CSV 面積表，以及標示待確認邊界的 PDF。',
      review:'我們會檢查比例、遺漏與重疊處。遇到樹木或陰影遮蔽的邊界，會標示出來供現場確認。',
      example:'查看洲美球場範例'
    }
  },
  {
    id:'bridge',
    en:{
      name:'AI-assisted bridge inspection',title:'Map damage by component',meta:'Annotated photos, DXF and CSV',
      about:'A single patch of exposed steel can appear in several photos. We group the views by bridge component, outline visible damage and link each observation to the original images.',
      input:'Inspection photos, a component list and reference drawings. Include camera positions or known reference points for a mapped overlay.',
      output:'Marked photographs, a CSV inspection register and a DXF overlay where photo locations can be verified.',
      review:'We flag suspected cracks, spalling and corrosion for review. Your inspector confirms the location, measurements and condition rating.',
      example:'A useful record links a pier ID, the suspected defect and all supporting photo numbers. Repeated views stay together.'
    },zh:{
      name:'AI 橋梁檢測輔助',title:'依構件標示劣化位置',meta:'標註照片、DXF 圖層與 CSV 清冊',
      about:'同一處鋼筋外露，可能出現在好幾張照片裡。我們依橋梁構件整理不同角度的照片，標示可見異狀，讓每筆紀錄都能回查原圖。',
      input:'現場照片、構件清單與參考圖說。如需套繪，請一併提供相機位置或已知控制點。',
      output:'異狀標註照片與 CSV 檢測清冊。位置可核對的項目，另提供 DXF 套繪圖層。',
      review:'我們標出疑似裂縫、剝落與鏽蝕處，由檢測人員確認位置、尺寸與劣化評等。',
      example:'以橋墩編號串起疑似異狀和多張佐證照片，讓覆核人員一次查看所有角度。'
    }
  },
  {
    id:'lidar',
    en:{
      name:'LiDAR processing',title:'Draw sections from scans',meta:'Classified points and terrain models',
      about:'Separate the ground from buildings and vegetation, then cut sections at the locations your design team needs. We keep gaps in coverage visible so you know where another scan may be needed.',
      input:'Registered LAS, LAZ or E57 scans, coordinate and elevation references, and section lines or station intervals.',
      output:'Classified point clouds, CAD cross-sections and terrain surfaces. We can agree on a LandXML or raster terrain file before the trial.',
      review:'We check alignment against supplied control points and report coverage gaps. A surveyor should confirm accuracy for the intended use.',
      example:'For a road corridor, request a section at each agreed station with the ground profile and obstructions on separate layers.'
    },zh:{
      name:'LiDAR 光達點雲處理',title:'從點雲擷取工程斷面',meta:'分類點雲、斷面圖與地形模型',
      about:'先區分地面、建物與植被，再依設計團隊指定的位置擷取斷面。缺少掃描資料的區域會清楚標示，方便安排補測。',
      input:'已完成套合的 LAS、LAZ 或 E57 點雲、坐標與高程基準，以及斷面位置或里程間距。',
      output:'分類點雲、CAD 橫斷面圖與地形模型。試作前可約定 LandXML 或網格地形檔格式。',
      review:'依控制點檢查套合結果，標示掃描死角。使用前請測量人員確認成果是否符合精度需求。',
      example:'例如沿道路每隔指定里程擷取橫斷面，把地面線與障礙物分別放在不同圖層。'
    }
  },
  {
    id:'site',video:'guangfu',
    en:{
      name:'Construction monitoring',title:'See what changed on site',meta:'Change maps and progress reports',
      about:'Compare two visits to the same site. We highlight visible changes by work area and link them to dated images so the project team can check progress and plan the next site walk.',
      input:'Two or more dated captures with overlapping coverage, a site boundary and, if available, the current work plan.',
      output:'A change map, a dated PDF progress summary and a CSV list of discrepancies to check on site.',
      review:'We flag differences in lighting, coverage and image alignment. The team confirms completed quantities and the reason for each change.',
      example:'The Guangfu film illustrates change detection with satellite imagery after a typhoon. Construction progress still requires verification on site.'
    },zh:{
      name:'施工進度追蹤',title:'比對不同時期的工地影像',meta:'變遷圖、進度報告與差異清單',
      about:'同一處工地，兩次拍攝之間有什麼變化？我們依施工區域標示影像差異，連結不同日期的原圖，方便核對進度與安排現場巡查。',
      input:'至少兩期涵蓋相同區域且附日期的影像、工區範圍，若有施工排程可一併提供。',
      output:'變遷圖、附日期的 PDF 進度摘要，以及待現場核對的 CSV 差異清單。',
      review:'我們會標示光照、涵蓋範圍與套合位置造成的差異，再由工程團隊確認變化原因及完成數量。',
      example:'花蓮光復影片以颱風前後的衛星影像示範如何比對植被變化。實際施工進度需搭配現場資料判讀。'
    }
  },
  {
    id:'tunnel',
    en:{
      name:'Tunnel inspection',title:'Compare lining defects over time',meta:'DXF overlays, CSV registers and PDF',
      about:'Follow a suspected crack or damp patch across inspection rounds. We align lining images and earlier records by tunnel, travel direction, distance and wall position.',
      input:'Unwrapped lining images or calibrated scans, field notes, chainage references and previous drawings where available.',
      output:'A layered DXF defect map, a CSV register and a PDF comparing current and earlier observations side by side.',
      review:'We keep conflicting positions separate until an inspector resolves them. An engineer confirms whether a change is real and what action is needed.',
      example:'If an image says 1K+240 and a field note says 1K+260, the review list shows both references and the 20 m difference.'
    },zh:{
      name:'隧道檢測與歷年比對',title:'追蹤隧道襯砌異狀變化',meta:'DXF 套繪圖、CSV 清冊與 PDF 報告',
      about:'同一條裂縫或疑似滲水處，和上次檢測相比有什麼變化？我們依隧道、行車方向、里程與襯砌部位套合各期影像及紀錄。',
      input:'隧道襯砌展開圖或校正後的掃描資料、現場紀錄、里程基準及既有圖說。',
      output:'依異狀分類的 DXF 圖層、CSV 異狀清冊，以及並列各期影像的 PDF 比對報告。',
      review:'若兩份紀錄的位置不一致，會保留原始資料並列入待確認清單，由工程人員判斷變化及後續處置。',
      example:'若照片標示 1K+240，現場紀錄卻是 1K+260，清單會並列兩筆來源，提醒覆核人員核對這 20 公尺的差距。'
    }
  },
  {
    id:'annotation',
    en:{
      name:'AI data annotation',title:'Build a training dataset',meta:'Reviewed masks, polygons and labels',
      about:'Turn a folder of engineering images into consistent examples for model training. We agree on class definitions with your team, generate initial labels and review ambiguous cases together.',
      input:'Approved images, video frames or point clouds, a class list, and examples of what to include and exclude.',
      output:'Reviewed masks, polygons or bounding boxes, an annotation guide and a quality summary. Choose a format such as COCO JSON or YOLO for images, or classified LAS for points.',
      review:'We check ambiguous labels and keep overlapping views of the same asset in one dataset split to avoid misleading test scores.',
      example:'For equipment detection, start by agreeing whether to tag an excavator when only its boom is visible.'
    },zh:{
      name:'AI 資料標註',title:'建立工程影像訓練資料集',meta:'人工複核的遮罩、多邊形與標籤',
      about:'把分散的工程影像整理成標準一致的訓練資料。我們和團隊定義類別，先由模型初步標註，再由人員複核容易混淆的案例。',
      input:'經授權的影像、影片畫格或點雲，搭配類別清單與應納入、排除的範例。',
      output:'複核後的遮罩、多邊形或邊界框、標註規則與品質摘要。影像可選 COCO JSON 或 YOLO，點雲可交付分類 LAS 檔。',
      review:'逐一核對有疑義的標籤，並將同一構件的相似照片放在同一組，避免訓練資料和測試資料重複。',
      example:'例如辨識施工機具時，先約定照片中只看得到挖土機手臂時，是否也要標註。'
    }
  }
];
