// Zhoumei 01. Coordinates on the 1024 x 832 orthophoto, in pixel-corner units.
// Quantities come from the same fitted vertices projected to EPSG:3826.
// Each bit in the export filename selects one court in this west-to-east order.
export const courts = [
  {
    "id": "C-01",
    "area": 258.25133718129933,
    "perimeter": 69.59067267938164,
    "centre": [
      219.486,
      328.635
    ],
    "outline": "141.56478,148.65681 300.56578,150.37464 296.77513,508.61301 138.40603,505.94569"
  },
  {
    "id": "C-02",
    "area": 255.97116674336374,
    "perimeter": 69.51860180065923,
    "centre": [
      421.358,
      409.575
    ],
    "outline": "344.54803,229.53957 503.28218,231.05344 500.26405,434.50000 494.21507,470.50000 494.96783,589.60999 339.43373,588.03599"
  },
  {
    "id": "C-03",
    "area": 256.4563992906277,
    "perimeter": 69.382763265242,
    "centre": [
      624.799,
      486.992
    ],
    "outline": "547.42663,308.06500 705.59076,309.12614 701.72652,665.91929 544.00781,665.22564"
  },
  {
    "id": "C-04",
    "area": 256.9816378502926,
    "perimeter": 69.41223076123846,
    "centre": [
      820.404,
      533.661
    ],
    "outline": "742.56647,354.62904 900.71238,356.14399 898.63941,712.69258 740.09631,711.67908"
  }
] as const;
