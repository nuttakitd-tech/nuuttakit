import React, { useState } from 'react';
import { Material, Member, TransactionItem, Transaction } from '../types';
import { Search, Plus, Trash2, Printer, Save, Scale, FileText, Eye, X, Download } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface BuyInProps {
  members: Member[];
  materials: Material[];
  transactions: Transaction[];
  onSaveTransaction: (
    memberId: string, 
    items: TransactionItem[], 
    details: { paymentMethod: string, luckyDrawStatus: string, note: string, transactionDate: string }
  ) => void;
  onDeleteTransaction: (id: string) => void;
}

export const BuyIn: React.FC<BuyInProps> = ({ members, materials, transactions, onSaveTransaction, onDeleteTransaction }) => {
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [cart, setCart] = useState<TransactionItem[]>([]);
  
  // Modal States
  const [isReceiptModalOpen, setIsReceiptModalOpen] = useState(false);
  const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  
  // Transaction Details
  const [paymentMethod, setPaymentMethod] = useState('เงินสด');
  const [luckyDrawStatus, setLuckyDrawStatus] = useState('ยังไม่จับ');
  const [note, setNote] = useState('');
  const [transactionDate, setTransactionDate] = useState(new Date().toISOString().split('T')[0]);
  
  // Temporary item state
  const [tempMaterialId, setTempMaterialId] = useState<string>('');
  const [tempWeight, setTempWeight] = useState<string>('');

  const filteredMembers = members.filter(m => 
    m.memberCode.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleMemberSearch = () => {
     const member = members.find(m => m.memberCode.toLowerCase() === searchTerm.toLowerCase());
     if (member) {
       setSelectedMember(member);
       setSearchTerm('');
     } else {
       alert('ไม่พบรหัสสมาชิกนี้');
     }
  };

  const handleAddItem = () => {
    if (!tempMaterialId || !tempWeight) return;
    const material = materials.find(m => m.id === tempMaterialId);
    if (!material) return;

    const weight = parseFloat(tempWeight);
    if (isNaN(weight) || weight <= 0) return;

    const newItem: TransactionItem = {
      materialId: material.id,
      materialName: material.name,
      quantity: weight,
      unit: material.unit,
      pricePerUnit: material.pricePerUnit,
      subtotal: weight * material.pricePerUnit
    };

    setCart([...cart, newItem]);
    setTempMaterialId('');
    setTempWeight('');
  };

  const handleRemoveItem = (index: number) => {
    setCart(cart.filter((_, i) => i !== index));
  };

  const totalAmount = cart.reduce((sum, item) => sum + item.subtotal, 0);

  const handleSave = () => {
    if (!selectedMember || cart.length === 0) return;
    onSaveTransaction(selectedMember.id, cart, { paymentMethod, luckyDrawStatus, note, transactionDate });
    setIsReceiptModalOpen(true);
  };

  const resetForm = () => {
    setSelectedMember(null);
    setSearchTerm('');
    setCart([]);
    setPaymentMethod('เงินสด');
    setLuckyDrawStatus('ยังไม่จับ');
    setNote('');
    // Optional: Reset date to today or keep selected date.
    setIsReceiptModalOpen(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    const element = document.getElementById('receipt-print');
    if (!element) return;

    try {
      setIsDownloading(true);
      const canvas = await html2canvas(element, { 
        scale: 2,
        backgroundColor: '#ffffff'
      });
      const imgData = canvas.toDataURL('image/png');
      
      const pdf = new jsPDF('p', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`receipt-${new Date().getTime()}.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('เกิดข้อผิดพลาดในการดาวน์โหลด PDF');
    } finally {
      setIsDownloading(false);
    }
  };

  // Filter today's transactions for the history list, or transactions matching the selected date
  const selectedDateObj = new Date(transactionDate);
  const displayTransactions = transactions.filter(t => 
    new Date(t.timestamp).toDateString() === selectedDateObj.toDateString()
  );

  // Helper component for Receipt Content (used in both Save Modal and View History Modal)
  const ReceiptContent = ({ 
    member, 
    items, 
    total, 
    date, 
    pm, 
    nt, 
    isHistory = false,
    onClose
  }: { 
    member: Member | { fullName: string, memberCode: string, community: string }, 
    items: TransactionItem[], 
    total: number, 
    date: string, 
    pm: string, 
    nt: string,
    isHistory?: boolean,
    onClose: () => void
  }) => (
    <div className="bg-white w-full max-w-md p-8 rounded-lg shadow-xl relative animate-fade-in flex flex-col max-h-[90vh]">
        <div id="receipt-print" className="bg-white text-gray-900 p-4 rounded-t-lg flex-1 overflow-y-auto">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold">{isHistory ? 'รายละเอียดการขาย' : 'ใบเสร็จรับเงิน'}</h2>
            <p className="text-gray-600">บริษัทคลองเตยวิสาหกิจ จำกัด</p>
            {!isHistory && <p className="text-xs text-gray-400 mt-1">{new Date().toLocaleString('th-TH')}</p>}
          </div>
          
          <div className="mb-4 border-b border-dashed border-gray-300 pb-4 text-sm">
            <p><strong>สมาชิก:</strong> {member.fullName}</p>
            <p><strong>รหัส:</strong> {member.memberCode || '-'}</p>
            <p><strong>ชุมชน:</strong> {member.community}</p>
            <p><strong>วันที่:</strong> {new Date(date).toLocaleDateString('th-TH')}</p>
            <p className="mt-2"><strong>การชำระเงิน:</strong> {pm}</p>
            {nt && <p><strong>หมายเหตุ:</strong> {nt}</p>}
          </div>

          <table className="w-full text-sm mb-4">
            <thead>
              <tr className="border-b">
                <th className="text-left py-1">รายการ (ราคา ณ วันที่)</th>
                <th className="text-right py-1">นน.</th>
                <th className="text-right py-1">รวม</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item, idx) => (
                <tr key={idx}>
                  <td className="py-1">
                    <div>{item.materialName}</div>
                    <div className="text-xs text-gray-500">@{item.pricePerUnit} บ.</div>
                  </td>
                  <td className="text-right">{item.quantity} {item.unit}</td>
                  <td className="text-right">{item.subtotal.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="border-t border-dashed border-gray-300 pt-4 flex justify-between items-center text-lg font-bold">
            <span>ยอดสุทธิ</span>
            <span>{total.toFixed(2)} บาท</span>
          </div>
        </div>

        <div className="mt-4 flex gap-2 no-print p-4 pt-0 border-t bg-white">
          <button onClick={handlePrint} className="flex-1 bg-gray-600 text-white py-2 rounded-lg hover:bg-gray-700 flex justify-center items-center gap-2 text-sm">
            <Printer size={16} /> พิมพ์
          </button>
          <button onClick={handleDownloadPDF} disabled={isDownloading} className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex justify-center items-center gap-2 text-sm disabled:bg-blue-400">
            {isDownloading ? 'กำลังสร้าง...' : <><Download size={16} /> ดาวน์โหลด</>}
          </button>
          <button onClick={onClose} className="flex-1 bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300 text-sm">
            ปิด
          </button>
        </div>
    </div>
  );

  return (
    <div className="space-y-6 pb-20">
       <h2 className="text-2xl font-bold text-gray-800">รับซื้อสินค้า (Buy-in)</h2>

      {/* View Transaction History Modal */}
      {viewingTransaction && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
           <ReceiptContent 
             member={{ 
               fullName: viewingTransaction.memberName, 
               memberCode: members.find(m => m.id === viewingTransaction.memberId)?.memberCode || '', 
               community: viewingTransaction.memberCommunity || ''
             }}
             items={viewingTransaction.items}
             total={viewingTransaction.totalAmount}
             date={viewingTransaction.timestamp}
             pm={viewingTransaction.paymentMethod}
             nt={viewingTransaction.note}
             isHistory={true}
             onClose={() => setViewingTransaction(null)}
           />
        </div>
      )}

      {/* Receipt Modal (New Transaction) */}
      {isReceiptModalOpen && selectedMember && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <ReceiptContent 
             member={selectedMember}
             items={cart}
             total={totalAmount}
             date={transactionDate}
             pm={paymentMethod}
             nt={note}
             onClose={resetForm}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel: Inputs */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section 1: Member Info */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">1. ข้อมูลสมาชิก</h3>
            
            <div className="flex gap-2 mb-4">
               <input 
                type="text" 
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none"
                placeholder="ระบุรหัสสมาชิก..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleMemberSearch()}
              />
              <button 
                onClick={handleMemberSearch}
                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
              >
                ค้นหา
              </button>
            </div>

            {selectedMember ? (
              <div className="bg-green-50 p-4 rounded-lg border border-green-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <p className="text-xs text-green-600 font-medium">ชื่อ-นามสกุล</p>
                  <p className="font-bold text-gray-800">{selectedMember.fullName}</p>
                </div>
                <div>
                  <p className="text-xs text-green-600 font-medium">ชุมชน</p>
                  <p className="font-bold text-gray-800">{selectedMember.community}</p>
                </div>
                <div>
                  <p className="text-xs text-green-600 font-medium">แต้มสะสม</p>
                  <p className="font-bold text-gray-800">{selectedMember.points}</p>
                </div>
              </div>
            ) : (
              <div className="text-gray-400 text-sm italic">กรุณาระบุรหัสสมาชิกเพื่อเริ่มทำรายการ</div>
            )}
          </div>

          {/* Section 2: Items */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
             <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">2. รายการวัสดุ</h3>
             
             {/* Add Item Form */}
             <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end mb-6">
               <div className="md:col-span-5">
                 <label className="block text-sm text-gray-600 mb-1">ประเภทวัสดุ</label>
                 <select 
                   className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-primary-500"
                   value={tempMaterialId}
                   onChange={(e) => setTempMaterialId(e.target.value)}
                 >
                   <option value="">-- เลือกรายการ --</option>
                   {materials.filter(m => m.isActive).map(m => (
                     <option key={m.id} value={m.id}>{m.name}</option>
                   ))}
                 </select>
               </div>
               <div className="md:col-span-2">
                 <label className="block text-sm text-gray-600 mb-1">ราคา/หน่วย</label>
                 <input 
                    type="text" 
                    disabled 
                    className="w-full p-2 bg-gray-100 border border-gray-200 rounded-lg text-gray-500"
                    value={tempMaterialId ? materials.find(m => m.id === tempMaterialId)?.pricePerUnit : ''}
                 />
               </div>
               <div className="md:col-span-3">
                 <label className="block text-sm text-gray-600 mb-1">น้ำหนัก (กก.)</label>
                 <input 
                   type="number" 
                   className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-primary-500"
                   placeholder="0.00"
                   value={tempWeight}
                   onChange={(e) => setTempWeight(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                 />
               </div>
               <div className="md:col-span-2">
                 <button 
                   onClick={handleAddItem}
                   className="w-full bg-green-600 text-white p-2 rounded-lg hover:bg-green-700"
                 >
                   เพิ่ม
                 </button>
               </div>
             </div>

             {/* Cart Table */}
             <div className="overflow-x-auto">
               <table className="w-full text-sm text-left">
                 <thead className="bg-gray-50 text-gray-600 border-b">
                   <tr>
                     <th className="p-3">สินค้า</th>
                     <th className="p-3 text-right">น้ำหนัก</th>
                     <th className="p-3 text-right">ราคา/กก.</th>
                     <th className="p-3 text-right">รวม (บาท)</th>
                     <th className="p-3 text-center">ลบ</th>
                   </tr>
                 </thead>
                 <tbody className="divide-y">
                   {cart.map((item, idx) => (
                     <tr key={idx}>
                       <td className="p-3">{item.materialName}</td>
                       <td className="p-3 text-right">{item.quantity} {item.unit}</td>
                       <td className="p-3 text-right">{item.pricePerUnit}</td>
                       <td className="p-3 text-right font-bold">{item.subtotal.toFixed(2)}</td>
                       <td className="p-3 text-center">
                         <button onClick={() => handleRemoveItem(idx)} className="text-red-500 hover:text-red-700">
                           <Trash2 size={16} />
                         </button>
                       </td>
                     </tr>
                   ))}
                   {cart.length === 0 && (
                     <tr>
                       <td colSpan={5} className="p-4 text-center text-gray-400">ยังไม่มีรายการ</td>
                     </tr>
                   )}
                 </tbody>
                 {cart.length > 0 && (
                   <tfoot className="bg-gray-50 font-bold">
                     <tr>
                       <td colSpan={3} className="p-3 text-right">รวมทั้งหมด</td>
                       <td className="p-3 text-right text-lg text-primary-700">{totalAmount.toFixed(2)}</td>
                       <td></td>
                     </tr>
                   </tfoot>
                 )}
               </table>
             </div>
          </div>
        </div>

        {/* Right Panel: Summary & Save */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100">
            <h3 className="text-lg font-bold text-gray-700 mb-4 border-b pb-2">3. สรุปและบันทึก</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">วันที่รับซื้อ</label>
                <input 
                  type="date" 
                  value={transactionDate} 
                  onChange={(e) => setTransactionDate(e.target.value)}
                  className="w-full p-2 border border-gray-300 rounded-lg outline-none focus:border-primary-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">วิธีการจ่าย</label>
                <select 
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={paymentMethod}
                  onChange={e => setPaymentMethod(e.target.value)}
                >
                  <option value="เงินสด">เงินสด</option>
                  <option value="แลกสินค้า">แลกสินค้า</option>
                  <option value="คูปอง">คูปอง</option>
                  <option value="สะสมแต้ม">สะสมแต้ม</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">สถานะการจับรางวัล</label>
                <select 
                  className="w-full p-2 border border-gray-300 rounded-lg"
                  value={luckyDrawStatus}
                  onChange={e => setLuckyDrawStatus(e.target.value)}
                >
                  <option value="ยังไม่จับ">ยังไม่จับ</option>
                  <option value="จับแล้ว">จับแล้ว</option>
                </select>
              </div>

              <div>
                 <label className="block text-sm font-medium text-gray-700 mb-1">หมายเหตุ</label>
                 <textarea 
                  className="w-full p-2 border border-gray-300 rounded-lg" 
                  rows={2}
                  value={note}
                  onChange={e => setNote(e.target.value)}
                 ></textarea>
              </div>

              <div className="pt-4 border-t">
                 <div className="flex justify-between items-center mb-4">
                   <span className="text-gray-600">ยอดสุทธิ</span>
                   <span className="text-3xl font-bold text-primary-600">{totalAmount.toFixed(2)}</span>
                 </div>
                 <button 
                  onClick={handleSave}
                  disabled={!selectedMember || cart.length === 0}
                  className="w-full bg-primary-600 text-white py-3 rounded-lg font-bold shadow-md hover:bg-primary-700 disabled:bg-gray-300 disabled:shadow-none flex justify-center items-center gap-2"
                 >
                   <Save size={20} /> บันทึกรายการ
                 </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* History Section */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mt-8">
        <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
          <FileText size={24} className="text-gray-500" />
          ประวัติการรับซื้อ (วันที่ {new Date(transactionDate).toLocaleDateString('th-TH')})
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50 text-gray-600 border-b">
              <tr>
                <th className="p-3">เวลา</th>
                <th className="p-3">สมาชิก</th>
                <th className="p-3">ชุมชน</th>
                <th className="p-3">จำนวนรายการ</th>
                <th className="p-3">ยอดเงิน</th>
                <th className="p-3">การจ่าย</th>
                <th className="p-3 text-right">จัดการ</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {displayTransactions.map(tx => (
                <tr key={tx.id} className="hover:bg-gray-50">
                  <td className="p-3">{new Date(tx.timestamp).toLocaleTimeString('th-TH')}</td>
                  <td className="p-3">{tx.memberName}</td>
                  <td className="p-3 text-sm text-gray-500">{tx.memberCommunity}</td>
                  <td className="p-3">{tx.items.length}</td>
                  <td className="p-3 font-bold text-green-600">{tx.totalAmount.toFixed(2)}</td>
                  <td className="p-3 text-sm">{tx.paymentMethod}</td>
                  <td className="p-3 text-right flex justify-end gap-2">
                    <button onClick={() => setViewingTransaction(tx)} className="text-blue-500 hover:bg-blue-50 p-2 rounded" title="ดูรายละเอียด">
                      <Eye size={16} />
                    </button>
                    <button onClick={() => onDeleteTransaction(tx.id)} className="text-red-500 hover:bg-red-50 p-2 rounded" title="ลบรายการ">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
              {displayTransactions.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-6 text-center text-gray-400">ไม่มีรายการซื้อขายในวันที่เลือก</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};