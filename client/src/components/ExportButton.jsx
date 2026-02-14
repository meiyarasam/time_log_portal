import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import axios from 'axios';
import { format, lastDayOfMonth, isSameDay } from 'date-fns';
import { BsFileEarmarkPdf } from 'react-icons/bs';

const ExportButton = ({ currentDate }) => {
    // Check if today is the last day of the month
    const isLastDay = isSameDay(new Date(), lastDayOfMonth(new Date()));

    // For testing purposes, uncomment below to force enable
    // const isLastDay = true;

    // If not last day, return nothing (hidden)
    if (!isLastDay) return null;

    const generatePDF = async () => {
        try {
            const userInfo = JSON.parse(localStorage.getItem('userInfo'));
            const config = { headers: { Authorization: `Bearer ${userInfo.token}` } };

            // Fetch all entries for the current month
            // We can reuse the existing API or filter a full list
            // Assuming we fetch all entries for now
            const { data } = await axios.get('/api/entries/my-entries', config);

            // Filter for current month
            const currentMonthEntries = data.filter(entry => {
                const entryDate = new Date(entry.date);
                return entryDate.getMonth() === new Date().getMonth() &&
                    entryDate.getFullYear() === new Date().getFullYear();
            });

            const doc = new jsPDF();

            // Title
            doc.setFontSize(18);
            doc.text(`Attendance Report - ${format(new Date(), 'MMMM yyyy')}`, 14, 22);

            // User Info
            doc.setFontSize(12);
            doc.text(`Name: ${userInfo.name}`, 14, 32);
            doc.text(`Employee ID: ${userInfo.employeeId || 'N/A'}`, 14, 38);
            doc.text(`Department: ${userInfo.department || 'N/A'}`, 14, 44);

            // Table
            const tableColumn = ["Date", "Morning Entry", "Lunch Out", "Lunch Return", "Evening Exit", "Status", "Hours"];
            const tableRows = [];

            // Sort by date
            currentMonthEntries.sort((a, b) => new Date(a.date) - new Date(b.date));

            currentMonthEntries.forEach(entry => {
                const rowData = [
                    format(new Date(entry.date), 'dd/MM/yyyy'),
                    entry.morningEntry ? format(new Date(entry.morningEntry), 'HH:mm') : '-',
                    entry.lunchOut ? format(new Date(entry.lunchOut), 'HH:mm') : '-',
                    entry.lunchReturn ? format(new Date(entry.lunchReturn), 'HH:mm') : '-',
                    entry.eveningExit ? format(new Date(entry.eveningExit), 'HH:mm') : '-',
                    entry.status,
                    entry.totalHours
                ];
                tableRows.push(rowData);
            });

            doc.autoTable({
                head: [tableColumn],
                body: tableRows,
                startY: 50,
            });

            doc.save(`Attendance_Report_${format(new Date(), 'MMM_yyyy')}.pdf`);

        } catch (error) {
            console.error("Export failed", error);
            alert("Failed to generate report");
        }
    };

    return (
        <button
            onClick={generatePDF}
            className="flex items-center bg-indigo-600 text-white px-4 py-2 rounded-lg hover:bg-indigo-700 transition-colors shadow-md"
        >
            <BsFileEarmarkPdf className="mr-2" />
            Export Report
        </button>
    );
};

export default ExportButton;
