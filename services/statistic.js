const transactionSchema = require("../schemas/transaction");
const dayjs = require("dayjs");
const isoWeek = require("dayjs/plugin/isoWeek");
dayjs.extend(isoWeek);

async function getStatistics(cardId, filter, offset = 0) {
    let now = dayjs();

    console.log("filter", filter);

    // dịch theo offset
    if (filter === "week") {
        now = now.add(offset, "week");
    } else if (filter === "month") {
        now = now.add(offset, "month");
    } else if (filter === "quarter") {
        now = now.add(offset, "quarter");
    } else if (filter === "year") {
        now = now.add(offset, "year");
    }

    let startDate, endDate;

    if (filter === "week") {
        // ISO week: bắt đầu từ Thứ 2 → Chủ Nhật
        startDate = now.startOf("isoWeek").toDate();
        endDate = now.endOf("isoWeek").toDate();
    } else if (filter === "month") {
        startDate = now.startOf("month").toDate();
        endDate = now.endOf("month").toDate();
    } else if (filter === "quarter") {
        startDate = now.startOf("quarter").toDate();
        endDate = now.endOf("quarter").toDate();
    } else if (filter === "year") {
        startDate = now.startOf("year").toDate();
        endDate = now.endOf("year").toDate();
    }

    const matchStage = {
        $match: {
            bank_card_id: cardId,
            date: { $gte: startDate, $lte: endDate },
        },
    };

    let groupStage;

    if (filter === "week") {
        groupStage = {
            $group: {
                _id: { day: { $dayOfWeek: "$date" } },
                income: { $sum: { $cond: [{ $eq: ["$method", "income"] }, "$amount", 0] } },
                expense: { $sum: { $cond: [{ $eq: ["$method", "expense"] }, "$amount", 0] } },
            },
        };
    } else if (filter === "month") {
        groupStage = {
            $group: {
                _id: { day: { $dayOfMonth: "$date" } },
                income: { $sum: { $cond: [{ $eq: ["$method", "income"] }, "$amount", 0] } },
                expense: { $sum: { $cond: [{ $eq: ["$method", "expense"] }, "$amount", 0] } },
            },
        };
    } else if (filter === "quarter" || filter === "year") {
        groupStage = {
            $group: {
                _id: { month: { $month: "$date" } },
                income: { $sum: { $cond: [{ $eq: ["$method", "income"] }, "$amount", 0] } },
                expense: { $sum: { $cond: [{ $eq: ["$method", "expense"] }, "$amount", 0] } },
            },
        };
    }

    const sortStage = { $sort: { "_id": 1 } };

    const data = await transactionSchema.aggregate([matchStage, groupStage, sortStage]);

    // Đưa data vào map để dễ tìm kiếm
    const dataMap = new Map();
    data.forEach(item => {
        if (filter === "week" || filter === "month") {
            dataMap.set(item._id.day, item);
        } else {
            dataMap.set(item._id.month, item);
        }
    });

    const labels = [];
    const incomeData = [];
    const expenseData = [];
    let totalIncome = 0;
    let totalExpense = 0;

    if (filter === "week") {
        const monday = dayjs(startDate); // startDate bây giờ chắc chắn là Thứ 2

        for (let i = 0; i < 7; i++) {
            const date = monday.add(i, "day");
            // Mongo $dayOfWeek: 1 = CN, 2 = T2, ..., 7 = T7
            const dayOfWeek = date.day() === 0 ? 1 : date.day() + 1;

            const item = dataMap.get(dayOfWeek);

            labels.push(date.format("DD/MM"));
            incomeData.push(item ? item.income : 0);
            expenseData.push(item ? item.expense : 0);
            totalIncome += item ? item.income : 0;
            totalExpense += item ? item.expense : 0;
        }
    } else if (filter === "month") {
        const daysInMonth = dayjs(startDate).daysInMonth();
        for (let i = 1; i <= daysInMonth; i++) {
            const item = dataMap.get(i);
            labels.push(dayjs(startDate).date(i).format("DD/MM"));
            incomeData.push(item ? item.income : 0);
            expenseData.push(item ? item.expense : 0);
            totalIncome += item ? item.income : 0;
            totalExpense += item ? item.expense : 0;
        }
    } else if (filter === "quarter" || filter === "year") {
        const startMonth = filter === "quarter" ? dayjs(startDate).month() + 1 : 1;
        const endMonth = filter === "quarter" ? startMonth + 2 : 12;
        for (let m = startMonth; m <= endMonth; m++) {
            const item = dataMap.get(m);
            labels.push(`Tháng ${m}`);
            incomeData.push(item ? item.income : 0);
            expenseData.push(item ? item.expense : 0);
            totalIncome += item ? item.income : 0;
            totalExpense += item ? item.expense : 0;
        }
    }

    return { labels, incomeData, expenseData, totalIncome, totalExpense, startDate, endDate };
}

module.exports = { getStatistics };
