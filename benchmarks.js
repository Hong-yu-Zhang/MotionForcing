window.MOTION_BENCHMARKS = {
  "libero": {
    "measures": [
      "Average",
      "Camera viewpoint",
      "Robot initial state",
      "Language",
      "Lighting",
      "Background",
      "Sensor noise",
      "Object layout"
    ],
    "rows": [
      {
        "name": "MotionForcing",
        "rates": [
          87.5,
          80.9,
          70.5,
          89.0,
          96.2,
          95.0,
          95.5,
          85.1
        ]
      },
      {
        "name": "Track4Action",
        "rates": [
          83.4,
          76.6,
          60.7,
          87.1,
          96.3,
          96.1,
          88.4,
          78.7
        ]
      },
      {
        "name": "Cosmos-Policy",
        "rates": [
          83.0,
          75.8,
          63.3,
          81.7,
          96.5,
          88.9,
          92.7,
          82.2
        ]
      },
      {
        "name": "ImageWAM",
        "rates": [
          82.9,
          80.8,
          50.3,
          91.4,
          98.1,
          85.5,
          93.8,
          80.5
        ]
      },
      {
        "name": "ABot-M0",
        "rates": [
          81.6,
          60.4,
          67.9,
          86.4,
          96.2,
          91.6,
          86.4,
          82.6
        ]
      },
      {
        "name": "LaMP",
        "rates": [
          80.8,
          64.5,
          69.6,
          88.2,
          95.3,
          97.4,
          76.9,
          73.8
        ]
      },
      {
        "name": "MINT-4B",
        "rates": [
          80.1,
          72.2,
          42.4,
          85.8,
          96.6,
          88.9,
          90.1,
          84.6
        ]
      },
      {
        "name": "PokeVLA",
        "rates": [
          80.0,
          84.7,
          46.1,
          84.8,
          94.6,
          82.6,
          89.8,
          77.2
        ]
      },
      {
        "name": "VLA-JEPA",
        "rates": [
          79.5,
          63.3,
          67.1,
          85.4,
          95.6,
          93.6,
          66.3,
          85.1
        ]
      },
      {
        "name": "JEPA-WAM",
        "rates": [
          79.2,
          79.2,
          59.2,
          68.2,
          93.3,
          94.6,
          83.6,
          76.1
        ]
      },
      {
        "name": "OpenVLA-OFT",
        "rates": [
          71.4,
          56.4,
          31.9,
          79.5,
          88.7,
          93.3,
          75.8,
          74.2
        ]
      },
      {
        "name": "π0",
        "rates": [
          56.1,
          13.8,
          6.0,
          58.8,
          85.0,
          81.4,
          79.0,
          68.9
        ]
      },
      {
        "name": "Fast-WAM",
        "rates": [
          51.4,
          16.4,
          44.5,
          68.9,
          78.2,
          53.7,
          37.7,
          60.7
        ]
      },
      {
        "name": "UniVLA",
        "rates": [
          45.8,
          1.8,
          46.2,
          69.6,
          69.0,
          81.0,
          21.2,
          31.9
        ]
      },
      {
        "name": "WorldVLA",
        "rates": [
          25.6,
          0.1,
          27.9,
          41.6,
          43.7,
          17.1,
          10.9,
          38.0
        ]
      }
    ],
    "title": "Robustness to perturbations",
    "note": "MotionForcing averages 87.5% across seven perturbations, 4.1 percentage points above Track4Action."
  },
  "robotwin": {
    "measures": [
      "Average",
      "Clean scenes",
      "Randomized scenes"
    ],
    "rows": [
      {
        "name": "MotionForcing",
        "rates": [
          92.2,
          92.9,
          91.5
        ]
      },
      {
        "name": "Fast-WAM",
        "rates": [
          91.8,
          91.9,
          91.8
        ]
      },
      {
        "name": "WAVE-0",
        "rates": [
          91.5,
          91.5,
          91.5
        ]
      },
      {
        "name": "LaWAM",
        "rates": [
          91.2,
          92.6,
          89.8
        ]
      },
      {
        "name": "Faster-WAM",
        "rates": [
          90.5,
          90.4,
          90.6
        ]
      },
      {
        "name": "StageWAM",
        "rates": [
          90.3,
          91.4,
          89.1
        ]
      },
      {
        "name": "BridgeWAM",
        "rates": [
          90.0,
          89.8,
          90.2
        ]
      },
      {
        "name": "Being-H0.7",
        "rates": [
          89.9,
          90.2,
          89.6
        ]
      },
      {
        "name": "LiLa-WAM",
        "rates": [
          89.8,
          90.5,
          89.0
        ]
      },
      {
        "name": "LAPT-Scale",
        "rates": [
          89.7,
          90.0,
          89.3
        ]
      },
      {
        "name": "RotVLA",
        "rates": [
          89.1,
          89.6,
          88.5
        ]
      },
      {
        "name": "RepWAM-5B",
        "rates": [
          88.9,
          89.3,
          88.4
        ]
      },
      {
        "name": "RynnVLA-Latent-4B",
        "rates": [
          88.6,
          88.7,
          88.4
        ]
      },
      {
        "name": "StarVLA-π",
        "rates": [
          88.5,
          88.1,
          88.8
        ]
      },
      {
        "name": "Motus",
        "rates": [
          87.8,
          88.7,
          87.0
        ]
      },
      {
        "name": "Efficient-WAM",
        "rates": [
          86.2,
          86.7,
          85.7
        ]
      },
      {
        "name": "GigaWorld-Policy",
        "rates": [
          85.7,
          86.4,
          85.0
        ]
      },
      {
        "name": "ABot-M0",
        "rates": [
          85.6,
          86.1,
          85.1
        ]
      },
      {
        "name": "Track4Action",
        "rates": [
          81.0,
          80.4,
          81.5
        ]
      },
      {
        "name": "π0.5",
        "rates": [
          79.8,
          82.7,
          76.8
        ]
      },
      {
        "name": "X-VLA",
        "rates": [
          72.8,
          72.8,
          72.8
        ]
      },
      {
        "name": "π0",
        "rates": [
          62.2,
          65.9,
          58.4
        ]
      }
    ],
    "title": "Bimanual manipulation",
    "note": "Across 50 tasks, MotionForcing reaches 92.9% in clean scenes and 91.5% with randomization."
  },
  "realworld": {
    "measures": [
      "Changed scenes",
      "Training scenes"
    ],
    "tasks": [
      "Tidy desk",
      "Fold towel",
      "Stack cups"
    ],
    "trialsPerTask": 20,
    "rows": [
      {
        "name": "MotionForcing",
        "rates": [
          75.0,
          88.3
        ],
        "successes": [
          [
            15,
            13,
            17
          ],
          [
            18,
            17,
            18
          ]
        ]
      },
      {
        "name": "V-JEPA features",
        "rates": [
          56.7,
          71.7
        ],
        "successes": [
          [
            11,
            10,
            13
          ],
          [
            15,
            12,
            16
          ]
        ]
      },
      {
        "name": "π0.5",
        "rates": [
          46.7,
          76.7
        ],
        "successes": [
          [
            10,
            8,
            10
          ],
          [
            13,
            15,
            18
          ]
        ]
      }
    ],
    "title": "Real-world manipulation",
    "note": "We run 20 trials per task in each setting. The changed scenes introduce colored lighting, patterned tablecloths and clutter."
  }
};
