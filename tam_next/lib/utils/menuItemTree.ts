export type nodeType = "item" | "group";

export interface TreeNode {
  id: string;
  title: string;
  type: nodeType;
  icon?: string;
  sortOrder?: string;
  static?: boolean;
  keys?: any;
  items?: TreeNode[];
  docs?: {
    value: string;
  };
}

export const staticMenu: TreeNode[] = [
  {
    id: "2",
    title: "Admin",
    static: true,
    type: "group",
    sortOrder: "1",
    icon: `${process.env.NEXT_PUBLIC_FILE_CDN_URL}torus/9.1/resources/icons/admin-svgrepo-com.svg`,
    items: [
      {
        id: "2-1",
        type: "item",
        sortOrder: "1",
        static: true,
        title: "Logs",
        icon: `${process.env.NEXT_PUBLIC_FILE_CDN_URL}torus/9.1/resources/icons/document-add-svgrepo-com.svg`,
        keys: {
          uf: "Logs Screen",
        },
      },
      {
        id: "2-1",
        type: "item",
        sortOrder: "1",
        static: true,
        title: "User",
        icon: `${process.env.NEXT_PUBLIC_FILE_CDN_URL}torus/9.1/resources/icons/user-plus-svgrepo-com.svg`,
        keys: {
          uf: "User Screen",
        },
      },
    ],
  },
];

export type sortingConditions =
  | "Newest"
  | "Oldest"
  | "Recently Modified"
  | "Recently Created"
  | "";

export const countryList = [
  {
    country: "India",

    code: "+91",

    mobile_number_length: 10,

    flag_image: "https://flagcdn.com/in.svg",
  },

  {
    country: "USA",

    code: "+1",

    mobile_number_length: 10,

    flag_image: "https://flagcdn.com/us.svg",
  },

  {
    country: "Kenya",

    code: "+254",

    mobile_number_length: 9,

    flag_image: "https://flagcdn.com/ke.svg",
  },

  {
    country: "Dubai",

    code: "+971",

    mobile_number_length: 9,

    flag_image: "https://flagcdn.com/ae.svg",
  },

  {
    country: "Australia",

    code: "+61",

    mobile_number_length: 9,

    flag_image: "https://flagcdn.com/au.svg",
  },
];

export const permissions = {
  bluetooth: false,
  biometrics: false,
  calendar: false,
  camera: false,
  contacts: false,
  location: false,
  microphone: false,
  notification: false,
  media: false,
  nfc: false,
  sms: false,
};

export const industryList = {
  "Information Technology (IT)": [
    "Software Development Company",
    "IT Consultancy Firm",
    "Cloud Services Provider",
    "Managed Services Provider (MSP)",
    "Data Analytics Company",
    "Cybersecurity Firm",
  ],
  Healthcare: [
    "Hospital/Healthcare Provider",
    "Medical Device Manufacturer",
    "HealthTech Start-Up",
    "Pharmaceutical Research Company",
    "Telemedicine Service Provider",
  ],
  "Financial Services": [
    "Bank/Financial Institution",
    "Insurance Company",
    "Investment Firm",
    "FinTech Start-Up",
    "Payment Gateway Provider",
  ],
  Manufacturing: [
    "Industrial Manufacturing Company",
    "Electronics Manufacturer",
    "Automotive Manufacturer",
    "Consumer Goods Manufacturer",
    "Aerospace Manufacturer",
  ],
  "Retail & E-commerce": [
    "Online Retailer (E-commerce)",
    "Brick-and-Mortar Retail Store",
    "Wholesale Distributor",
    "Marketplace Platform Provider",
    "Retail Tech Company",
  ],
  Telecommunications: [
    "Telecom Network Provider",
    "Internet Service Provider (ISP)",
    "Mobile Network Operator",
    "Telecom Equipment Manufacturer",
    "Satellite Communications Company",
  ],
  Education: [
    "Educational Institution (School, College, University)",
    "EdTech Start-Up",
    "Online Learning Platform",
    "Educational Publishing Company",
    "Training & Development Organization",
  ],
  "Real Estate": [
    "Real Estate Development Company",
    "Property Management Firm",
    "Real Estate Investment Trust (REIT)",
    "Real Estate Agency",
    "Online Property Marketplace",
  ],
  "Transportation & Logistics": [
    "Logistics Service Provider",
    "Freight Forwarding Company",
    "Transportation Management System (TMS) Provider",
    "Shipping Company",
    "Ride-Hailing/Delivery Service",
  ],
  Construction: [
    "Construction Company",
    "Civil Engineering Firm",
    "General Contractor",
    "Architecture and Design Firm",
    "Building Materials Supplier",
  ],
  "Hospitality & Tourism": [
    "Hotel/Resort Chain",
    "Travel Agency",
    "Online Travel Booking Platform",
    "Restaurant Group",
    "Event Management Company",
  ],
  "Energy & Utilities": [
    "Power Generation Company",
    "Renewable Energy Provider",
    "Oil & Gas Company",
    "Utility Services Provider (Electricity, Water, Gas)",
    "Energy Consultancy Firm",
  ],
  "Media & Entertainment": [
    "Media Production Company (TV, Film, Radio)",
    "Publishing House",
    "Online Streaming Platform",
    "Advertising Agency",
    "Video Game Development Studio",
  ],
  Automotive: [
    "Automobile Manufacturer",
    "Auto Parts Supplier",
    "Automotive Design Firm",
    "Electric Vehicle (EV) Company",
    "Auto Dealership",
  ],
  "Aerospace & Defense": [
    "Aerospace Manufacturer",
    "Defense Contractor",
    "Aviation Services Provider",
    "Space Technology Company",
    "Military Equipment Manufacturer",
  ],
  Agriculture: [
    "Agribusiness Company",
    "Farm Equipment Manufacturer",
    "Food Processing Company",
    "AgriTech Start-Up",
    "Agricultural Cooperative",
  ],
  "Pharmaceuticals & Biotechnology": [
    "Pharmaceutical Manufacturer",
    "Biotech Research Firm",
    "Drug Development Company",
    "Contract Research Organization (CRO)",
    "Clinical Trials Management Organization",
  ],
  "Public Sector & Government": [
    "Government Department or Agency",
    "Public Health Institution",
    "Municipal Corporation",
    "Defense Organization",
    "Government Consultancy Services",
  ],
  "Non-Profit & Social Services": [
    "Charitable Organization",
    "NGO (Non-Governmental Organization)",
    "Social Enterprise",
    "Advocacy Group",
    "Humanitarian Aid Organization",
  ],
  "Professional Services": [
    "Legal Services Firm",
    "Accounting & Audit Firm",
    "Consulting Services Provider",
    "Human Resources (HR) Services Company",
    "Marketing & Advertising Agency",
  ],
  "Food & Beverage": [
    "Restaurant Chain",
    "Food Processing Company",
    "Beverage Manufacturer",
    "Catering Services Provider",
    "Packaged Food Company",
  ],
  Insurance: [
    "Life Insurance Company",
    "General Insurance Company",
    "Reinsurance Company",
    "Insurance Brokerage Firm",
    "InsurTech Start-Up",
  ],
  "Legal Services": [
    "Law Firm",
    "Legal Consultancy Firm",
    "Corporate Legal Department",
    "Intellectual Property (IP) Services Firm",
    "Legal Tech Start-Up",
  ],
  "Mining & Natural Resources": [
    "Mining Company",
    "Natural Gas Extraction Company",
    "Oil Exploration Company",
    "Renewable Resources Company",
    "Commodities Trading Firm",
  ],
  "Environmental Services": [
    "Environmental Consultancy",
    "Waste Management Company",
    "Renewable Energy Provider",
    "Sustainable Development Firm",
    "Water Treatment Services",
  ],
};

export const organizationSize = [
  "1-10 employees.",
  "11-50 employees.",
  "51-200 employees.",
  "201-500 employees.",
  "501-1000 employees.",
  "1000+ employees.",
];

export const persistenceOptions = [
  {
    name: "Mongo DB",
    code: "mongodb",
  },
  {
    name: "Distributed File System",
    code: "dfs",
  },
];

export const suffixes: any = {
    DF: ["DFD"],
    UF: ["UFM", "UFW"],
    PF: ["PFD" , "CAFD" , "PAFD"],
    API: ["MSD", "ERD" , "APIPD" , "APICD"],
    AIF: ["AIFD"],
    CDF: ["DPD", "IFD"],
  };
