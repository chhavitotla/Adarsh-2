// import React, { useState } from "react";
// import { Save, Upload, AlertCircle, CheckCircle } from "lucide-react";
// import axios from "axios";

// const VDPFormComponent = () => {
//   const [activeFormat, setActiveFormat] = useState("format1");
//   const [errors, setErrors] = useState([]);
//   const [showErrors, setShowErrors] = useState(false);

//   const [formData, setFormData] = useState({
//     format1: {
//       villageName: "",
//       gramPanchayat: "",
//       block: "",
//       district: "",
//       state: "",
//       pincode: "",
//       totalPopulation: "",
//       totalHouseholds: "",
//       scPopulation: "",
//       stPopulation: "",
//       totalArea: "",
//       cultivableArea: "",
//       forestArea: "",
//       wastelandArea: "",
//       villageCategory: "",
//       connectivityStatus: "",
//       nearestTown: "",
//       distanceFromTown: "",
//     },
//     format2: {
//       educationFacilities: {
//         primarySchools: "",
//         upperPrimarySchools: "",
//         secondarySchools: "",
//         anganwadiCenters: "",
//         educationNeeds: "",
//       },
//       healthFacilities: {
//         phc: "",
//         subCenter: "",
//         hospitals: "",
//         healthNeeds: "",
//       },
//       waterSupply: {
//         pipeWaterConnections: "",
//         handPumps: "",
//         openWells: "",
//         waterNeeds: "",
//       },
//       sanitation: {
//         householdsWithToilet: "",
//         communityToilets: "",
//         sanitationNeeds: "",
//       },
//       roads: { puccaRoads: "", kacchaRoads: "", roadNeeds: "" },
//       electricity: {
//         electrifiedHouseholds: "",
//         streetLights: "",
//         electricityNeeds: "",
//       },
//       livelihoods: {
//         agricultureBased: "",
//         selfEmployed: "",
//         dailyWage: "",
//         livelihoodNeeds: "",
//       },
//     },
//     format3A: [],
//     format3B: {
//       totalBeneficiaries: "",
//       scBeneficiaries: "",
//       stBeneficiaries: "",
//       obcBeneficiaries: "",
//       generalBeneficiaries: "",
//       belowPovertyLine: "",
//       schemes: {
//         pmay: "",
//         ujjwala: "",
//         swachBharat: "",
//         mudra: "",
//         others: "",
//       },
//       actionPlan: "",
//     },
//     format4: [],
//   });

//   const handleInputChange = (format, field, value, subField = null) => {
//     setFormData((prev) => {
//       if (subField) {
//         return {
//           ...prev,
//           [format]: {
//             ...prev[format],
//             [field]: { ...prev[format][field], [subField]: value },
//           },
//         };
//       }
//       return { ...prev, [format]: { ...prev[format], [field]: value } };
//     });
//   };

//   const addHouseholdEntry = () => {
//     setFormData((prev) => ({
//       ...prev,
//       format3A: [
//         ...prev.format3A,
//         {
//           id: Date.now(),
//           headName: "",
//           fatherName: "",
//           category: "",
//           household: "",
//           familyMembers: "",
//           annualIncome: "",
//           landHolding: "",
//           occupation: "",
//           rationCard: "",
//           bankAccount: "",
//           schemes: "",
//           needs: "",
//         },
//       ],
//     }));
//   };

//   const addInfrastructureWork = () => {
//     setFormData((prev) => ({
//       ...prev,
//       format4: [
//         ...prev.format4,
//         {
//           id: Date.now(),
//           workName: "",
//           workType: "",
//           location: "",
//           estimatedCost: "",
//           fundingSource: "",
//           startDate: "",
//           completionDate: "",
//           status: "",
//           beneficiaries: "",
//           remarks: "",
//         },
//       ],
//     }));
//   };

//   const removeEntry = (format, id) => {
//     setFormData((prev) => ({
//       ...prev,
//       [format]: prev[format].filter((item) => item.id !== id),
//     }));
//   };

//   const handleArrayInputChange = (format, id, field, value) => {
//     setFormData((prev) => ({
//       ...prev,
//       [format]: prev[format].map((item) =>
//         item.id === id ? { ...item, [field]: value } : item
//       ),
//     }));
//   };

//   const validateForm = () => {
//     const errorList = [];
//     const requiredFormat1 = [
//       "villageName",
//       "gramPanchayat",
//       "block",
//       "district",
//       "state",
//     ];
//     requiredFormat1.forEach((field) => {
//       if (!formData.format1[field])
//         errorList.push(
//           `Format I: ${field.replace(/([A-Z])/g, " $1").trim()} is required`
//         );
//     });

//     Object.keys(formData.format2).forEach((section) => {
//       const sectionData = formData.format2[section];
//       const allEmpty = Object.values(sectionData).every((val) => !val);
//       if (allEmpty)
//         errorList.push(
//           `Format II: ${section
//             .replace(/([A-Z])/g, " $1")
//             .trim()} needs at least one field filled`
//         );
//     });

//     if (formData.format3A.length === 0) {
//       errorList.push("Format III-A: At least one household entry is required");
//     } else {
//       formData.format3A.forEach((h, i) => {
//         if (!h.headName || !h.category || !h.familyMembers) {
//           errorList.push(
//             `Format III-A: Household #${
//               i + 1
//             } - Head Name, Category, and Family Members are required`
//           );
//         }
//       });
//     }

//     if (
//       !formData.format3B.totalBeneficiaries ||
//       !formData.format3B.actionPlan
//     ) {
//       errorList.push(
//         "Format III-B: Total Beneficiaries and Action Plan are required"
//       );
//     }

//     if (formData.format4.length === 0) {
//       errorList.push(
//         "Format IV: At least one infrastructure work entry is required"
//       );
//     } else {
//       formData.format4.forEach((w, i) => {
//         if (!w.workName || !w.workType || !w.estimatedCost) {
//           errorList.push(
//             `Format IV: Work #${
//               i + 1
//             } - Work Name, Type, and Estimated Cost are required`
//           );
//         }
//       });
//     }

//     setErrors(errorList);
//     return errorList.length === 0;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     setShowErrors(false);
//     if (validateForm()) {
//       try {
//         const response = await axios.post(
//           "https://backendpmajay.vercel.app/village/vdp/submit",
//           formData
//         );
//         console.log("Login response data:", response.data);
//       } catch (error) {
//         console.log(error);
//         console.log("error");
//       }
//     } else {
//       setShowErrors(true);
//       alert("❌ Please fill all required fields!");
//       window.scrollTo({ top: 0, behavior: "smooth" });
//     }
//   };

//   const loadMockData = () => {
//     setFormData({
//       format1: {
//         villageName: "Rampur",
//         gramPanchayat: "Rampur GP",
//         block: "Dharampur",
//         district: "Valsad",
//         state: "Gujarat",
//         pincode: "396050",
//         totalPopulation: "2500",
//         totalHouseholds: "450",
//         scPopulation: "300",
//         stPopulation: "150",
//         totalArea: "350",
//         cultivableArea: "250",
//         forestArea: "50",
//         wastelandArea: "50",
//         villageCategory: "plains",
//         connectivityStatus: "well-connected",
//         nearestTown: "Valsad",
//         distanceFromTown: "15",
//       },
//       format2: {
//         educationFacilities: {
//           primarySchools: "2",
//           upperPrimarySchools: "1",
//           secondarySchools: "1",
//           anganwadiCenters: "3",
//           educationNeeds: "Need computer lab and library expansion",
//         },
//         healthFacilities: {
//           phc: "1",
//           subCenter: "1",
//           hospitals: "0",
//           healthNeeds: "Require ambulance service and specialist doctors",
//         },
//         waterSupply: {
//           pipeWaterConnections: "300",
//           handPumps: "25",
//           openWells: "10",
//           waterNeeds: "Pipeline extension to remote areas needed",
//         },
//         sanitation: {
//           householdsWithToilet: "400",
//           communityToilets: "5",
//           sanitationNeeds: "50 households still need toilets",
//         },
//         roads: {
//           puccaRoads: "12",
//           kacchaRoads: "8",
//           roadNeeds: "Internal roads need concrete paving",
//         },
//         electricity: {
//           electrifiedHouseholds: "440",
//           streetLights: "45",
//           electricityNeeds: "Solar street lights needed",
//         },
//         livelihoods: {
//           agricultureBased: "250",
//           selfEmployed: "100",
//           dailyWage: "100",
//           livelihoodNeeds: "Youth skill development programs",
//         },
//       },
//       format3A: [
//         {
//           id: 1,
//           headName: "Ramesh Kumar Patel",
//           fatherName: "Suresh Patel",
//           category: "OBC",
//           household: "HH001",
//           familyMembers: "5",
//           annualIncome: "120000",
//           landHolding: "2.5",
//           occupation: "Farming",
//           rationCard: "APL",
//           bankAccount: "Yes",
//           schemes: "PMAY, Ujjwala",
//           needs: "Agricultural equipment subsidy",
//         },
//         {
//           id: 2,
//           headName: "Lakshmi Devi",
//           fatherName: "Ganesh Prasad",
//           category: "SC",
//           household: "HH002",
//           familyMembers: "4",
//           annualIncome: "80000",
//           landHolding: "0.5",
//           occupation: "Daily Wage",
//           rationCard: "BPL",
//           bankAccount: "Yes",
//           schemes: "PMAY, MUDRA",
//           needs: "House repair and livelihood support",
//         },
//       ],
//       format3B: {
//         totalBeneficiaries: "450",
//         scBeneficiaries: "80",
//         stBeneficiaries: "40",
//         obcBeneficiaries: "180",
//         generalBeneficiaries: "150",
//         belowPovertyLine: "120",
//         schemes: {
//           pmay: "50",
//           ujjwala: "200",
//           swachBharat: "50",
//           mudra: "30",
//           others: "100",
//         },
//         actionPlan:
//           "Phase 1: Complete 50 house constructions. Phase 2: Provide skill training to 100 youth. Phase 3: Establish SHGs for women empowerment.",
//       },
//       format4: [
//         {
//           id: 1,
//           workName: "Construction of Community Hall",
//           workType: "Community Hall",
//           location: "Village Center",
//           estimatedCost: "5000000",
//           fundingSource: "MGNREGA",
//           startDate: "2025-01-15",
//           completionDate: "2025-06-30",
//           status: "Approved",
//           beneficiaries: "2500",
//           remarks: "Foundation work to begin",
//         },
//         {
//           id: 2,
//           workName: "Road Concreting - Main Street",
//           workType: "Road",
//           location: "Main Street 2km",
//           estimatedCost: "3000000",
//           fundingSource: "PMGSY",
//           startDate: "2025-02-01",
//           completionDate: "2025-05-31",
//           status: "Proposed",
//           beneficiaries: "1500",
//           remarks: "Awaiting technical approval",
//         },
//       ],
//     });
//     alert("✅ Mock data loaded!");
//   };

//   return (
//     <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
//       <div className="max-w-7xl mx-auto">
//         <div className="bg-white rounded-lg shadow-xl overflow-hidden">
//           <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-6 text-white">
//             <h1 className="text-3xl font-bold mb-2">
//               Village Development Plan (VDP)
//             </h1>
//             <p className="text-blue-100">Adarsh Gram Yojana - Format I to IV</p>
//           </div>

//           {showErrors && errors.length > 0 && (
//             <div className="bg-red-50 border-l-4 border-red-500 p-4 m-4">
//               <div className="flex items-start">
//                 <AlertCircle
//                   className="text-red-500 mr-3 flex-shrink-0"
//                   size={24}
//                 />
//                 <div>
//                   <h3 className="text-red-800 font-bold mb-2">
//                     Please fix these errors:
//                   </h3>
//                   <ul className="list-disc list-inside space-y-1 text-red-700">
//                     {errors.map((error, i) => (
//                       <li key={i}>{error}</li>
//                     ))}
//                   </ul>
//                 </div>
//               </div>
//             </div>
//           )}

//           <div className="bg-gray-50 border-b overflow-x-auto">
//             <div className="flex space-x-1 p-2 min-w-max">
//               {[
//                 { id: "format1", label: "Format I" },
//                 { id: "format2", label: "Format II" },
//                 { id: "format3A", label: "Format III-A" },
//                 { id: "format3B", label: "Format III-B" },
//                 { id: "format4", label: "Format IV" },
//               ].map((tab) => (
//                 <button
//                   key={tab.id}
//                   onClick={() => setActiveFormat(tab.id)}
//                   className={`px-4 py-2 rounded-t-lg font-medium transition-colors ${
//                     activeFormat === tab.id
//                       ? "bg-white text-blue-600 border-b-2 border-blue-600"
//                       : "text-gray-600 hover:bg-gray-100"
//                   }`}
//                 >
//                   {tab.label}
//                 </button>
//               ))}
//             </div>
//           </div>

//           <form onSubmit={handleSubmit} className="p-6">
//             {activeFormat === "format1" && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-bold text-gray-800">
//                   Basic Village Information
//                 </h2>
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                   {[
//                     {
//                       label: "Village Name *",
//                       field: "villageName",
//                       type: "text",
//                     },
//                     {
//                       label: "Gram Panchayat *",
//                       field: "gramPanchayat",
//                       type: "text",
//                     },
//                     { label: "Block *", field: "block", type: "text" },
//                     { label: "District *", field: "district", type: "text" },
//                     { label: "State *", field: "state", type: "text" },
//                     { label: "Pincode", field: "pincode", type: "text" },
//                     {
//                       label: "Total Population",
//                       field: "totalPopulation",
//                       type: "number",
//                     },
//                     {
//                       label: "Total Households",
//                       field: "totalHouseholds",
//                       type: "number",
//                     },
//                     {
//                       label: "SC Population",
//                       field: "scPopulation",
//                       type: "number",
//                     },
//                     {
//                       label: "ST Population",
//                       field: "stPopulation",
//                       type: "number",
//                     },
//                     {
//                       label: "Total Area (ha)",
//                       field: "totalArea",
//                       type: "number",
//                     },
//                     {
//                       label: "Cultivable Area (ha)",
//                       field: "cultivableArea",
//                       type: "number",
//                     },
//                     {
//                       label: "Forest Area (ha)",
//                       field: "forestArea",
//                       type: "number",
//                     },
//                     {
//                       label: "Wasteland Area (ha)",
//                       field: "wastelandArea",
//                       type: "number",
//                     },
//                   ].map(({ label, field, type }) => (
//                     <div key={field}>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         {label}
//                       </label>
//                       <input
//                         type={type}
//                         value={formData.format1[field]}
//                         onChange={(e) =>
//                           handleInputChange("format1", field, e.target.value)
//                         }
//                         className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                       />
//                     </div>
//                   ))}
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Village Category
//                     </label>
//                     <select
//                       value={formData.format1.villageCategory}
//                       onChange={(e) =>
//                         handleInputChange(
//                           "format1",
//                           "villageCategory",
//                           e.target.value
//                         )
//                       }
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                     >
//                       <option value="">Select</option>
//                       <option value="plains">Plains</option>
//                       <option value="hilly">Hilly</option>
//                       <option value="tribal">Tribal</option>
//                       <option value="coastal">Coastal</option>
//                     </select>
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Connectivity Status
//                     </label>
//                     <select
//                       value={formData.format1.connectivityStatus}
//                       onChange={(e) =>
//                         handleInputChange(
//                           "format1",
//                           "connectivityStatus",
//                           e.target.value
//                         )
//                       }
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                     >
//                       <option value="">Select</option>
//                       <option value="well-connected">Well Connected</option>
//                       <option value="partially-connected">
//                         Partially Connected
//                       </option>
//                       <option value="remote">Remote</option>
//                     </select>
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Nearest Town
//                     </label>
//                     <input
//                       type="text"
//                       value={formData.format1.nearestTown}
//                       onChange={(e) =>
//                         handleInputChange(
//                           "format1",
//                           "nearestTown",
//                           e.target.value
//                         )
//                       }
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                     />
//                   </div>
//                   <div>
//                     <label className="block text-sm font-medium text-gray-700 mb-1">
//                       Distance from Town (km)
//                     </label>
//                     <input
//                       type="number"
//                       step="0.1"
//                       value={formData.format1.distanceFromTown}
//                       onChange={(e) =>
//                         handleInputChange(
//                           "format1",
//                           "distanceFromTown",
//                           e.target.value
//                         )
//                       }
//                       className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                     />
//                   </div>
//                 </div>
//               </div>
//             )}

//             {activeFormat === "format2" && (
//               <div className="space-y-4">
//                 <h2 className="text-2xl font-bold text-gray-800 mb-4">
//                   Need Assessment
//                 </h2>
//                 {[
//                   {
//                     title: "Education",
//                     section: "educationFacilities",
//                     fields: [
//                       "primarySchools",
//                       "upperPrimarySchools",
//                       "secondarySchools",
//                       "anganwadiCenters",
//                       "educationNeeds",
//                     ],
//                   },
//                   {
//                     title: "Health",
//                     section: "healthFacilities",
//                     fields: ["phc", "subCenter", "hospitals", "healthNeeds"],
//                   },
//                   {
//                     title: "Water Supply",
//                     section: "waterSupply",
//                     fields: [
//                       "pipeWaterConnections",
//                       "handPumps",
//                       "openWells",
//                       "waterNeeds",
//                     ],
//                   },
//                   {
//                     title: "Sanitation",
//                     section: "sanitation",
//                     fields: [
//                       "householdsWithToilet",
//                       "communityToilets",
//                       "sanitationNeeds",
//                     ],
//                   },
//                   {
//                     title: "Roads",
//                     section: "roads",
//                     fields: ["puccaRoads", "kacchaRoads", "roadNeeds"],
//                   },
//                   {
//                     title: "Electricity",
//                     section: "electricity",
//                     fields: [
//                       "electrifiedHouseholds",
//                       "streetLights",
//                       "electricityNeeds",
//                     ],
//                   },
//                   {
//                     title: "Livelihoods",
//                     section: "livelihoods",
//                     fields: [
//                       "agricultureBased",
//                       "selfEmployed",
//                       "dailyWage",
//                       "livelihoodNeeds",
//                     ],
//                   },
//                 ].map(({ title, section, fields }) => (
//                   <div key={section} className="bg-blue-50 rounded-lg p-4">
//                     <h3 className="font-semibold text-gray-800 mb-3">
//                       {title}
//                     </h3>
//                     <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                       {fields.map((field) => (
//                         <div
//                           key={field}
//                           className={
//                             field.includes("Needs") ? "md:col-span-2" : ""
//                           }
//                         >
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             {field.replace(/([A-Z])/g, " $1").trim()}
//                           </label>
//                           {field.includes("Needs") ? (
//                             <textarea
//                               value={formData.format2[section][field]}
//                               onChange={(e) =>
//                                 handleInputChange(
//                                   "format2",
//                                   section,
//                                   e.target.value,
//                                   field
//                                 )
//                               }
//                               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                               rows="2"
//                             />
//                           ) : (
//                             <input
//                               type="number"
//                               value={formData.format2[section][field]}
//                               onChange={(e) =>
//                                 handleInputChange(
//                                   "format2",
//                                   section,
//                                   e.target.value,
//                                   field
//                                 )
//                               }
//                               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                             />
//                           )}
//                         </div>
//                       ))}
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             )}

//             {activeFormat === "format3A" && (
//               <div className="space-y-6">
//                 <div className="flex justify-between items-center">
//                   <h2 className="text-2xl font-bold text-gray-800">
//                     Household Data
//                   </h2>
//                   <button
//                     type="button"
//                     onClick={addHouseholdEntry}
//                     className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
//                   >
//                     + Add Household
//                   </button>
//                 </div>
//                 {formData.format3A.length === 0 ? (
//                   <div className="text-center py-12 bg-gray-50 rounded-lg">
//                     <p className="text-gray-500 mb-4">No households added</p>
//                     <button
//                       type="button"
//                       onClick={addHouseholdEntry}
//                       className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
//                     >
//                       Add First Household
//                     </button>
//                   </div>
//                 ) : (
//                   formData.format3A.map((h, i) => (
//                     <div
//                       key={h.id}
//                       className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200"
//                     >
//                       <div className="flex justify-between mb-4">
//                         <h3 className="text-lg font-semibold">
//                           Household #{i + 1}
//                         </h3>
//                         <button
//                           type="button"
//                           onClick={() => removeEntry("format3A", h.id)}
//                           className="text-red-600 hover:text-red-800"
//                         >
//                           Remove
//                         </button>
//                       </div>
//                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                         {[
//                           {
//                             label: "Head Name *",
//                             field: "headName",
//                             type: "text",
//                           },
//                           {
//                             label: "Father's Name",
//                             field: "fatherName",
//                             type: "text",
//                           },
//                           {
//                             label: "Household ID",
//                             field: "household",
//                             type: "text",
//                           },
//                           {
//                             label: "Family Members *",
//                             field: "familyMembers",
//                             type: "number",
//                           },
//                           {
//                             label: "Annual Income",
//                             field: "annualIncome",
//                             type: "number",
//                           },
//                           {
//                             label: "Land Holding (acres)",
//                             field: "landHolding",
//                             type: "number",
//                           },
//                           {
//                             label: "Occupation",
//                             field: "occupation",
//                             type: "text",
//                           },
//                           {
//                             label: "Schemes Availed",
//                             field: "schemes",
//                             type: "text",
//                           },
//                         ].map(({ label, field, type }) => (
//                           <div key={field}>
//                             <label className="block text-sm font-medium text-gray-700 mb-1">
//                               {label}
//                             </label>
//                             <input
//                               type={type}
//                               value={h[field]}
//                               onChange={(e) =>
//                                 handleArrayInputChange(
//                                   "format3A",
//                                   h.id,
//                                   field,
//                                   e.target.value
//                                 )
//                               }
//                               className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                             />
//                           </div>
//                         ))}
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Category *
//                           </label>
//                           <select
//                             value={h.category}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format3A",
//                                 h.id,
//                                 "category",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           >
//                             <option value="">Select</option>
//                             <option value="SC">SC</option>
//                             <option value="ST">ST</option>
//                             <option value="OBC">OBC</option>
//                             <option value="General">General</option>
//                           </select>
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Ration Card
//                           </label>
//                           <select
//                             value={h.rationCard}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format3A",
//                                 h.id,
//                                 "rationCard",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           >
//                             <option value="">Select</option>
//                             <option value="APL">APL</option>
//                             <option value="BPL">BPL</option>
//                             <option value="AAY">AAY</option>
//                             <option value="None">None</option>
//                           </select>
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Bank Account
//                           </label>
//                           <select
//                             value={h.bankAccount}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format3A",
//                                 h.id,
//                                 "bankAccount",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           >
//                             <option value="">Select</option>
//                             <option value="Yes">Yes</option>
//                             <option value="No">No</option>
//                           </select>
//                         </div>
//                         <div className="md:col-span-3">
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Needs/Requirements
//                           </label>
//                           <textarea
//                             value={h.needs}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format3A",
//                                 h.id,
//                                 "needs",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                             rows="2"
//                           />
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             )}

//             {activeFormat === "format3B" && (
//               <div className="space-y-6">
//                 <h2 className="text-2xl font-bold text-gray-800">
//                   Consolidation & Action Plan
//                 </h2>
//                 <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                   {[
//                     {
//                       label: "Total Beneficiaries *",
//                       field: "totalBeneficiaries",
//                     },
//                     { label: "SC Beneficiaries", field: "scBeneficiaries" },
//                     { label: "ST Beneficiaries", field: "stBeneficiaries" },
//                     { label: "OBC Beneficiaries", field: "obcBeneficiaries" },
//                     {
//                       label: "General Beneficiaries",
//                       field: "generalBeneficiaries",
//                     },
//                     { label: "Below Poverty Line", field: "belowPovertyLine" },
//                   ].map(({ label, field }) => (
//                     <div key={field}>
//                       <label className="block text-sm font-medium text-gray-700 mb-1">
//                         {label}
//                       </label>
//                       <input
//                         type="number"
//                         value={formData.format3B[field]}
//                         onChange={(e) =>
//                           handleInputChange("format3B", field, e.target.value)
//                         }
//                         className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                       />
//                     </div>
//                   ))}
//                 </div>
//                 <div className="bg-indigo-50 rounded-lg p-4">
//                   <h3 className="font-semibold text-gray-800 mb-3">
//                     Scheme Coverage
//                   </h3>
//                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                     {["pmay", "ujjwala", "swachBharat", "mudra", "others"].map(
//                       (field) => (
//                         <div key={field}>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             {field.toUpperCase()}
//                           </label>
//                           <input
//                             type="number"
//                             value={formData.format3B.schemes[field]}
//                             onChange={(e) =>
//                               handleInputChange(
//                                 "format3B",
//                                 "schemes",
//                                 e.target.value,
//                                 field
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                       )
//                     )}
//                   </div>
//                 </div>
//                 <div>
//                   <label className="block text-sm font-medium text-gray-700 mb-1">
//                     Action Plan *
//                   </label>
//                   <textarea
//                     value={formData.format3B.actionPlan}
//                     onChange={(e) =>
//                       handleInputChange(
//                         "format3B",
//                         "actionPlan",
//                         e.target.value
//                       )
//                     }
//                     className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                     rows="6"
//                     placeholder="Describe the action plan..."
//                   />
//                 </div>
//               </div>
//             )}

//             {activeFormat === "format4" && (
//               <div className="space-y-6">
//                 <div className="flex justify-between items-center">
//                   <h2 className="text-2xl font-bold text-gray-800">
//                     Infrastructure Works
//                   </h2>
//                   <button
//                     type="button"
//                     onClick={addInfrastructureWork}
//                     className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
//                   >
//                     + Add Work
//                   </button>
//                 </div>
//                 {formData.format4.length === 0 ? (
//                   <div className="text-center py-12 bg-gray-50 rounded-lg">
//                     <p className="text-gray-500 mb-4">
//                       No infrastructure works added
//                     </p>
//                     <button
//                       type="button"
//                       onClick={addInfrastructureWork}
//                       className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700"
//                     >
//                       Add First Work
//                     </button>
//                   </div>
//                 ) : (
//                   formData.format4.map((w, i) => (
//                     <div
//                       key={w.id}
//                       className="bg-gray-50 rounded-lg p-4 border-2 border-gray-200"
//                     >
//                       <div className="flex justify-between mb-4">
//                         <h3 className="text-lg font-semibold">Work #{i + 1}</h3>
//                         <button
//                           type="button"
//                           onClick={() => removeEntry("format4", w.id)}
//                           className="text-red-600 hover:text-red-800"
//                         >
//                           Remove
//                         </button>
//                       </div>
//                       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//                         <div className="md:col-span-2">
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Work Name *
//                           </label>
//                           <input
//                             type="text"
//                             value={w.workName}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "workName",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Work Type *
//                           </label>
//                           <select
//                             value={w.workType}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "workType",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           >
//                             <option value="">Select</option>
//                             <option value="Road">Road</option>
//                             <option value="Water Supply">Water Supply</option>
//                             <option value="Sanitation">Sanitation</option>
//                             <option value="Education">Education</option>
//                             <option value="Health">Health</option>
//                             <option value="Community Hall">
//                               Community Hall
//                             </option>
//                             <option value="Drainage">Drainage</option>
//                             <option value="Other">Other</option>
//                           </select>
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Location
//                           </label>
//                           <input
//                             type="text"
//                             value={w.location}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "location",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Estimated Cost (₹) *
//                           </label>
//                           <input
//                             type="number"
//                             value={w.estimatedCost}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "estimatedCost",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Funding Source
//                           </label>
//                           <input
//                             type="text"
//                             value={w.fundingSource}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "fundingSource",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Start Date
//                           </label>
//                           <input
//                             type="date"
//                             value={w.startDate}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "startDate",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Completion Date
//                           </label>
//                           <input
//                             type="date"
//                             value={w.completionDate}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "completionDate",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Status
//                           </label>
//                           <select
//                             value={w.status}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "status",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           >
//                             <option value="">Select</option>
//                             <option value="Proposed">Proposed</option>
//                             <option value="Approved">Approved</option>
//                             <option value="In Progress">In Progress</option>
//                             <option value="Completed">Completed</option>
//                           </select>
//                         </div>
//                         <div>
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Beneficiaries
//                           </label>
//                           <input
//                             type="number"
//                             value={w.beneficiaries}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "beneficiaries",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                           />
//                         </div>
//                         <div className="md:col-span-3">
//                           <label className="block text-sm font-medium text-gray-700 mb-1">
//                             Remarks
//                           </label>
//                           <textarea
//                             value={w.remarks}
//                             onChange={(e) =>
//                               handleArrayInputChange(
//                                 "format4",
//                                 w.id,
//                                 "remarks",
//                                 e.target.value
//                               )
//                             }
//                             className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500"
//                             rows="2"
//                           />
//                         </div>
//                       </div>
//                     </div>
//                   ))
//                 )}
//               </div>
//             )}

//             <div className="flex gap-4 mt-8 pt-6 border-t">
//               <button
//                 type="submit"
//                 className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 font-semibold flex items-center gap-2"
//               >
//                 <Save size={20} />
//                 Submit Form
//               </button>

//               <button
//                 type="button"
//                 onClick={loadMockData}
//                 className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 font-semibold flex items-center gap-2"
//               >
//                 <Upload size={20} />
//                 Load Mock Data
//               </button>

//               <button
//                 type="button"
//                 onClick={() => {
//                   const dataStr = JSON.stringify(formData, null, 2);
//                   const dataBlob = new Blob([dataStr], {
//                     type: "application/json",
//                   });
//                   const url = URL.createObjectURL(dataBlob);
//                   const link = document.createElement("a");
//                   link.href = url;
//                   link.download = "vdp_form_data.json";
//                   link.click();
//                 }}
//                 className="bg-purple-600 text-white px-6 py-3 rounded-md hover:bg-purple-700 font-semibold"
//               >
//                 Export JSON
//               </button>

//               <button
//                 type="button"
//                 onClick={() => {
//                   if (confirm("Reset all data?")) window.location.reload();
//                 }}
//                 className="bg-red-600 text-white px-6 py-3 rounded-md hover:bg-red-700 font-semibold"
//               >
//                 Reset
//               </button>
//             </div>
//           </form>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default VDPFormComponent;
