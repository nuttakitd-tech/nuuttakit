import { GoogleGenAI } from "@google/genai";
import { Transaction, Material, Member } from "../types";

const API_KEY = process.env.API_KEY || '';

export const analyzeDataWithGemini = async (
  transactions: Transaction[], 
  materials: Material[],
  members: Member[]
): Promise<string> => {
  if (!API_KEY) {
    return "API Key not found. Please configure the environment variable.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: API_KEY });
    
    // Prepare a summary to send to Gemini to avoid token limits with large raw data
    const totalRevenue = transactions.reduce((sum, t) => sum + t.totalAmount, 0);
    const totalWeight = transactions.reduce((sum, t) => sum + t.items.reduce((w, i) => w + i.quantity, 0), 0);
    
    // Top materials logic
    const materialStats: Record<string, number> = {};
    transactions.forEach(t => {
      t.items.forEach(item => {
        materialStats[item.materialName] = (materialStats[item.materialName] || 0) + item.quantity;
      });
    });
    
    const summaryPrompt = `
      คุณคือผู้ช่วยอัจฉริยะสำหรับ "บริษัทคลองเตยวิสาหกิจ จำกัด" ซึ่งทำธุรกิจรับซื้อของเก่า/รีไซเคิล
      ช่วยวิเคราะห์ข้อมูลสรุปต่อไปนี้และให้คำแนะนำเชิงกลยุทธ์สั้นๆ เป็นภาษาไทย 3 ข้อ:
      
      ข้อมูลปัจจุบัน:
      - ยอดรับซื้อรวมทั้งหมด: ${totalRevenue.toLocaleString()} บาท
      - น้ำหนักวัสดุรวมที่รับซื้อ: ${totalWeight.toLocaleString()} กิโลกรัม
      - จำนวนสมาชิกทั้งหมด: ${members.length} คน
      - รายการวัสดุที่มีการซื้อขายสูงสุด: ${JSON.stringify(Object.entries(materialStats).sort((a, b) => b[1] - a[1]).slice(0, 3))}
      
      คำแนะนำควรเกี่ยวกับ:
      1. แนวโน้มวัสดุที่กำลังเป็นที่นิยม
      2. คำแนะนำในการกระตุ้นให้สมาชิกนำขยะมาขายเพิ่มขึ้น
      3. การบริหารจัดการสต็อกคร่าวๆ
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: summaryPrompt,
    });

    return response.text || "ไม่สามารถวิเคราะห์ข้อมูลได้ในขณะนี้";
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "เกิดข้อผิดพลาดในการเชื่อมต่อกับ AI Assistant";
  }
};