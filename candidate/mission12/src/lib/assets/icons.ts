// Typed SVG primitives extracted verbatim from approved Stitch 02_scientific_library_16_disciplines.
// Rendered declaratively without innerHTML or {@html} for strict CSP / Trusted Types safety.
export interface SvgPrimitive {
  tag: string;
  attrs: Record<string, string>;
}
export interface DisciplineGlyphSpec {
  viewBox: string;
  elements: SvgPrimitive[];
}
export const DISCIPLINE_GLYPHS: Record<string, DisciplineGlyphSpec> = {
  "mathematics": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "path",
        "attrs": {
          "d": "M10 50H54 M14 54V10 M16 44Q32 10 52 18 M32 20V50",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "3",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }
      }
    ]
  },
  "physics": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "ellipse",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "rx": "24",
          "ry": "10",
          "transform": "rotate(-25 32 32)",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5"
        }
      },
      {
        "tag": "ellipse",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "rx": "24",
          "ry": "10",
          "transform": "rotate(25 32 32)",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "4",
          "fill": "currentColor"
        }
      }
    ]
  },
  "chemistry": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "polygon",
        "attrs": {
          "points": "32,12 49,22 49,42 32,52 15,42 15,22",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "7",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2"
        }
      }
    ]
  },
  "biology": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "path",
        "attrs": {
          "d": "M20 12C44 22 44 42 20 52 M44 12C20 22 20 42 44 52 M22 22H42 M22 42H42",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5",
          "stroke-linecap": "round"
        }
      }
    ]
  },
  "statistics": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "path",
        "attrs": {
          "d": "M10 48H54 M12 46C22 46 24 16 32 16C40 16 42 46 52 46 M32 16V48",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5",
          "stroke-linecap": "round"
        }
      }
    ]
  },
  "computer-science": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "14",
          "r": "4",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "18",
          "cy": "34",
          "r": "4",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "46",
          "cy": "34",
          "r": "4",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "12",
          "cy": "50",
          "r": "3",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "24",
          "cy": "50",
          "r": "3",
          "fill": "currentColor"
        }
      },
      {
        "tag": "path",
        "attrs": {
          "d": "M32 18L18 30 M32 18L46 30 M18 38L12 47 M18 38L24 47",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.2"
        }
      }
    ]
  },
  "astronomy": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "20",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2",
          "stroke-dasharray": "4 3"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "6",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "48",
          "cy": "20",
          "r": "3.5",
          "fill": "currentColor"
        }
      }
    ]
  },
  "earth-science": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "20",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5"
        }
      },
      {
        "tag": "path",
        "attrs": {
          "d": "M12 32H52 M18 22Q32 28 46 22 M18 42Q32 36 46 42",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2"
        }
      }
    ]
  },
  "artificial-intelligence": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "circle",
        "attrs": {
          "cx": "14",
          "cy": "20",
          "r": "3.5",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "14",
          "cy": "44",
          "r": "3.5",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "14",
          "r": "3.5",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "3.5",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "50",
          "r": "3.5",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "50",
          "cy": "32",
          "r": "4",
          "fill": "currentColor"
        }
      },
      {
        "tag": "path",
        "attrs": {
          "d": "M17 20L29 14 M17 20L29 32 M17 44L29 32 M17 44L29 50 M35 14L47 32 M35 32L46 32 M35 50L47 32",
          "stroke": "currentColor",
          "stroke-width": "1.8"
        }
      }
    ]
  },
  "robotics": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "path",
        "attrs": {
          "d": "M14 50H34 M22 50L28 30L46 20",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "3",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "28",
          "cy": "30",
          "r": "4",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "46",
          "cy": "20",
          "r": "4",
          "fill": "currentColor"
        }
      }
    ]
  },
  "quantum": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "20",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.2"
        }
      },
      {
        "tag": "ellipse",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "rx": "20",
          "ry": "7",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "1.6",
          "stroke-dasharray": "3 3"
        }
      },
      {
        "tag": "line",
        "attrs": {
          "x1": "32",
          "y1": "32",
          "x2": "43",
          "y2": "17",
          "stroke": "currentColor",
          "stroke-width": "2.5",
          "stroke-linecap": "round"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "43",
          "cy": "17",
          "r": "3",
          "fill": "currentColor"
        }
      }
    ]
  },
  "engineering": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "polygon",
        "attrs": {
          "points": "12,48 32,16 52,48",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5",
          "stroke-linejoin": "round"
        }
      },
      {
        "tag": "path",
        "attrs": {
          "d": "M22 32H42 M32 16V48",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2"
        }
      }
    ]
  },
  "energy": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "circle",
        "attrs": {
          "cx": "32",
          "cy": "32",
          "r": "19",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.2"
        }
      },
      {
        "tag": "path",
        "attrs": {
          "d": "M34 17L24 34H33L30 47L41 30H32Z",
          "fill": "currentColor"
        }
      }
    ]
  },
  "materials-science": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "rect",
        "attrs": {
          "x": "16",
          "y": "22",
          "width": "22",
          "height": "22",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.2"
        }
      },
      {
        "tag": "rect",
        "attrs": {
          "x": "26",
          "y": "12",
          "width": "22",
          "height": "22",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.2"
        }
      },
      {
        "tag": "path",
        "attrs": {
          "d": "M16 22L26 12 M38 22L48 12 M16 44L26 34 M38 44L48 34",
          "stroke": "currentColor",
          "stroke-width": "1.8"
        }
      }
    ]
  },
  "neuroscience": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "path",
        "attrs": {
          "d": "M10 38H20L26 16L32 48L38 30L44 38H54",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.8",
          "stroke-linecap": "round",
          "stroke-linejoin": "round"
        }
      }
    ]
  },
  "aerospace": {
    "viewBox": "0 0 64 64",
    "elements": [
      {
        "tag": "path",
        "attrs": {
          "d": "M12 46Q30 14 52 18",
          "fill": "none",
          "stroke": "currentColor",
          "stroke-width": "2.5",
          "stroke-dasharray": "4 3"
        }
      },
      {
        "tag": "polygon",
        "attrs": {
          "points": "52,18 42,15 46,24",
          "fill": "currentColor"
        }
      },
      {
        "tag": "circle",
        "attrs": {
          "cx": "14",
          "cy": "46",
          "r": "4",
          "fill": "currentColor"
        }
      }
    ]
  }
};
