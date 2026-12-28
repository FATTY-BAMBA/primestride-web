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
      name:'Aerial mapping & CAD drafting', title:'From aerial image to DXF and quantity table', meta:'Every outline carries an ID that matches its row in the area table. Edges hidden by trees or shadow are flagged.',
      about:'Planning a resurfacing job? Mark one example of the pavement you want counted. We trace matching surfaces across the site and give each outline an ID that links it to the quantity table.',
      input:'A georeferenced aerial image, site boundary and a sample drawing showing your layer names and units.',
      output:'A georeferenced DXF with closed outlines, CSV tables of areas and vertices, and a PDF highlighting edges to review. GIS layers are available too.',
      review:'We check scale, gaps and overlaps. Where trees or shadows hide an edge, we flag it for your team.',
      example:'Explore the four courts'
    },zh:{
      name:'空拍影像判讀與 CAD 製圖', title:'正射影像交回 DXF 與數量表', meta:'每個輪廓都有編號，可對照面積表；樹木或陰影遮蔽的邊界另行標示。',
      about:'準備估算鋪面更新數量？先圈出要計算的範圍，我們會依照範例描繪全區同類鋪面，每個輪廓都有對應的編號，可直接核對數量表。',
      input:'有坐標的正射影像、基地範圍，以及標明圖層名稱與單位的圖檔範例。',
      output:'含坐標及封閉輪廓的分層 DXF 圖檔、CSV 面積表與頂點坐標表，以及標示待確認邊界的 PDF。也可提供 GIS 圖層。',
      review:'我們會檢查比例、遺漏與重疊處。遇到樹木或陰影遮蔽的邊界，會標示出來供現場確認。',
      example:'查看洲美球場範例'
    }
  },
  {
    id:'bridge',
    en:{
      name:'Infrastructure inspection support', title:'Bridge photos in, inspection register out', meta:'Photos are grouped by component with suspected defects outlined. Your inspector confirms size, location and the DER&U rating.',
      about:'A single patch of exposed steel can appear in several photos. We group the views by bridge component, outline visible damage and link each observation to the original images.',
      input:'Inspection photos, component IDs and a sample of your inspection form. Include reference drawings if available.',
      output:'Annotated photos and a CSV register linking each observation to its photo, component, review decision and notes.',
      review:'We flag suspected cracks, spalling and corrosion for review. Your inspector confirms the location, measurements and condition rating.',
      example:'A useful record links a pier ID, the suspected defect and all supporting photo numbers. Repeated views stay together.'
    },zh:{
      name:'基礎設施檢測支援', title:'橋檢照片整理成逐構件檢測清冊', meta:'同一處異狀的照片歸到同一構件並標出疑似劣化，由檢測人員確認位置、尺寸與 DER&U 評等。',
      about:'同一處鋼筋外露，可能出現在好幾張照片裡。我們依橋梁構件整理不同角度的照片，標示可見異狀，讓每筆紀錄都能回查原圖。',
      input:'現場照片、構件編號和常用的檢測表範例。若有參考圖說，也請一併提供。',
      output:'標註照片與 CSV 檢測清冊，每筆紀錄都能對照原圖、構件、複核結果與備註。',
      review:'我們標出疑似裂縫、剝落與鏽蝕處，由檢測人員確認位置、尺寸與劣化評等。',
      example:'以橋墩編號串起疑似異狀和多張佐證照片，讓覆核人員一次查看所有角度。'
    }
  },
  {
    id:'lidar',
    en:{
      name:'LiDAR processing & survey comparison', title:'Compare two surveys, section by section', meta:'Get an elevation change map and cross-sections at matching stations. Gaps in survey coverage are flagged.',
      about:'Compare repeat LiDAR surveys along roads, riverbanks and earthworks. We map where ground elevations changed so your team can plan the next site visit.',
      input:'Two surveys of the same area, their dates, coordinate and height references, and any survey control or route lines. We work with LAS, LAZ, E57 and terrain grids.',
      output:'An elevation change map, areas to review and cross-sections in DXF and CSV. We can also supply classified points, GeoTIFF terrain models and volume estimates where survey quality allows.',
      review:'We check coverage, reference systems and alignment against available control points. A surveyor should verify accuracy before design or quantity decisions.',
      example:'For a mountain road, compare profiles at the same stations and give the field crew a shortlist of slopes to inspect.'
    },zh:{
      name:'光達資料處理與多期比對', title:'兩期測量，逐斷面比對高程變化', meta:'交付高程差異圖、DXF 斷面圖與 CSV 高程表，並列出建議優先現勘的位置。',
      about:'比對道路沿線、河岸與工地的多期光達資料，標出地面高程變化，協助工程團隊安排現勘。',
      input:'同一地區兩期的光達資料、測量日期、平面坐標與高程基準。如有控制點或路線圖，也請一併提供。可使用 LAS、LAZ、E57 點雲或網格地形模型。',
      output:'高程差異圖、建議複查位置、DXF 斷面圖與 CSV 高程表。可另提供分類點雲、GeoTIFF 地形模型，並依測量精度評估是否適合估算土方量。',
      review:'檢查資料涵蓋範圍與坐標基準，依現有控制點查核套合情形。用於設計或計量前，須由測量人員確認精度。',
      example:'以山區道路為例，沿相同里程比對歷次斷面，列出建議優先現勘的邊坡。'
    }
  },
  {
    id:'site',video:'guangfu',
    en:{
      name:'Site & infrastructure change detection', title:'Know where to look before you drive out', meta:'Dated photos, drone surveys or satellite images are compared, and visible changes become a checklist for your site visit.',
      about:'We compare site photos, drone surveys or satellite images and flag visible changes for your team to check.',
      input:'Images of the same place on two dates and the area or feature you want us to check.',
      output:'A dated comparison and a list of locations to review. For georeferenced imagery, we can also provide map layers and area estimates.',
      review:'We check alignment, shadows and missing coverage. Your team confirms the cause of each change on site.',
      example:'Compare satellite images of Guangfu before and after Typhoon Ragasa.'
    },zh:{
      name:'工地與基礎設施變遷偵測', title:'現勘之前，先拿到變異點清單', meta:'比對不同日期的現場照片、空拍或衛星影像，標出有變化的位置；變化原因由現場團隊確認。',
      about:'我們比對現場照片、空拍或衛星影像，標出有變化的位置，協助團隊安排現場查核。',
      input:'同一地點不同日期的影像，以及想比對的範圍或項目。',
      output:'附日期的影像對照與待查核清單。若影像有地理座標，也可提供 GIS 圖層與面積估算。',
      review:'我們檢查影像套合、陰影與缺漏範圍，再由現場團隊確認變化原因。',
      example:'比對樺加沙颱風前後的花蓮光復衛星影像。'
    }
  },
  {
    id:'tunnel',
    en:{
      name:'Tunnel defect mapping & comparison', title:'Track every lining defect from visit to visit', meta:'Earlier drawings and new images are aligned by chainage. Where two records disagree, both stay on the review list.',
      about:'Follow a suspected crack or damp patch across inspection rounds. We align lining images and earlier records by tunnel, travel direction, distance and wall position.',
      input:'Unwrapped lining images or calibrated scans, field notes, chainage references and previous drawings where available.',
      output:'A layered DXF defect map, a CSV register and a PDF comparing current and earlier observations side by side.',
      review:'We keep conflicting positions separate until an inspector resolves them. An engineer confirms whether a change is real and what action is needed.',
      example:'If an image says 1K+240 and a field note says 1K+260, the review list shows both references and the 20 m difference.'
    },zh:{
      name:'隧道異狀套繪與歷年比對', title:'每一處襯砌異狀，歷次檢測都能追蹤', meta:'依里程套繪各期圖說與影像；兩份紀錄位置不一致時並列保留，交工程人員判定。',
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
      name:'Engineering data annotation', title:'Reviewed labels for your own AI models', meta:'For teams training detection models: COCO or YOLO files with the labeling rules and a quality summary.',
      about:'Turn a folder of engineering images into consistent examples for model training. We agree on class definitions with your team, generate initial labels and review ambiguous cases together.',
      input:'Approved images, video frames or point clouds, a class list, and examples of what to include and exclude.',
      output:'Reviewed masks, polygons or bounding boxes, an annotation guide and a quality summary. Choose a format such as COCO JSON or YOLO for images, or classified LAS for points.',
      review:'We check ambiguous labels and keep overlapping views of the same asset in one dataset split to avoid misleading test scores.',
      example:'When tracing an excavator, include its bucket and leave out the soil it drops.'
    },zh:{
      name:'工程影像與點雲標註', title:'為自建 AI 模型準備複核過的標註資料', meta:'提供 COCO 或 YOLO 檔案、標註規則與品質摘要，適合正在訓練辨識模型的團隊。',
      about:'把分散的工程影像整理成標準一致的訓練資料。我們和團隊定義類別，先由模型初步標註，再由人員複核容易混淆的案例。',
      input:'經授權的影像、影片畫格或點雲，搭配類別清單與應納入、排除的範例。',
      output:'複核後的遮罩、多邊形或邊界框、標註規則與品質摘要。影像可選 COCO JSON 或 YOLO，點雲可交付分類 LAS 檔。',
      review:'逐一核對有疑義的標籤，並將同一構件的相似照片放在同一組，避免訓練資料和測試資料重複。',
      example:'標註挖土機時要包含鏟斗，排除正在落下的土石。'
    }
  },
  {
    id:'structural',
    en:{
      name:'Structural drawing analysis', title:'Trace beam quantities back to the drawings', meta:'Preliminary bar schedules, 3D reinforcement views and a list of dimensions to confirm.',
      about:'We match beam marks on the floor plan to reinforcement details, calculate the known steel quantities and flag conflicting dimensions before your team prices the work.',
      input:'A structural plan, its reinforcement details and general notes, all with revision dates. Send your quantity template if you have one.',
      output:'A beam register, preliminary bar schedules in Excel, illustrated PDF sheets and a list of questions linked to the relevant drawing pages.',
      review:'Your engineer confirms the governing dimensions, continuity, stirrup closures, cover, laps and anchorage before ordering or detailing steel.',
      example:'Which span should the estimator use?'
    },zh:{
      name:'結構圖說分析', title:'從鋼筋數量表查回梁配筋圖', meta:'交付鋼筋數量初估、3D 配筋示意及尺寸待確認清單。',
      about:'我們逐一核對平面梁號與配筋詳圖，估算可確認的鋼筋數量，並在報價前列出圖說不一致之處。',
      input:'請提供結構平面圖、配筋詳圖與設計總說明，並註明修訂日期。如有慣用的數量表，也可一併提供。',
      output:'梁位清冊、Excel 鋼筋數量初估表、附配筋示意的 PDF 單梁表，以及註明圖說頁次的待確認清單。',
      review:'採購或繪製施工詳圖前，請由工程師確認適用尺寸、主筋連續性、箍筋閉合方式、保護層、搭接與錨定。',
      example:'估算鋼筋數量，該用哪個淨跨？'
    }
  }
];
