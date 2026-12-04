import React, { useEffect, useState } from "react"

import { EditDeleteButton, ShowBoxNumber } from "../dependence/Cpnt";
import { useFetch } from "../dependence/CustomHook";

function BudgetManagement() {
    const [allBudgets] = useFetch("/budgets/all");
    const [allExpenses] = useFetch("/budgets/expenses");

    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });

    const [selMonth, setSelMonth] = useState(today.slice(0, 7));

    const [budgetCategory, setBudgetCategory] = useState([]);
    const [detail, setDetail] = useState(null);
    const [expenses, setExpenses] = useState([]);

    // 선택한 월의 예산 목록
    useEffect(() => {
        setBudgetCategory(allBudgets.filter(budget => budget.budget_month?.slice(0, 7) === selMonth));
    }, [allBudgets, selMonth]);
    // 첫 번째 예산을 상세보기 기본값으로 설정
    useEffect(() => {
        setDetail(budgetCategory[0] ?? null);
    }, [budgetCategory]);
    // 선택한 월의 전체 지출 목록
    useEffect(() => {
        setExpenses(allExpenses.filter(expense =>
            budgetCategory.some(budget => budget.budget_id === expense.budget_id )));
    }, [allExpenses, budgetCategory]);

    const totalBudget = budgetCategory.reduce((sum, budget) => sum + Number(budget.budget_amount), 0);
    const totalUsed = expenses.reduce((sum, expense) => sum + Number(expense.expense_amount), 0);
    return (
        <div>
            <h1>예산관리</h1>
            <div className="box-container">
                {/* toLocaleString 숫자를 지정한 지역의 표기 방식에 맞춰 문자열로 바꿔주는 함수 */}
                <ShowBoxNumber txt="총예산" length={totalBudget.toLocaleString("ko-KR")} cnt={"원"} />
                <ShowBoxNumber txt="사용액" length={totalUsed.toLocaleString("ko-KR")} cnt={"원"} />
                <ShowBoxNumber txt="남은예산" length={(totalBudget - totalUsed).toLocaleString("ko-KR")} cnt={"원"} />
            </div>
            <div className="container-top">
                <div className="select-date">
                    <input type="month" onChange={(e) => setSelMonth(e.target.value)} value={selMonth} />
                </div>
                {/* useEffect의 의존성 yearMonth를 변경하는 select */}
            </div>
            <div className="container">
                <div className="center">
                    {budgetCategory.map(budget => (
                        <BudgetBar key={budget.budget_id} budget={budget} onSelect={setDetail} />
                    ))}
                </div>
                <Detail detail={detail} expenses={expenses.filter(e => e.budget_id === detail?.budget_id)}
                // 지출목록중 선택된 예산 항목의 아이디를 가지고 있는 것만 filter
                />
            </div>
        </div>
    )
}

function BudgetBar({ budget, onSelect }) {
    return (
        <div className="center-list" onClick={() => onSelect(budget)}>
            <h3>{budget.budget_name}</h3>
            <p><span>예산</span>{budget.budget_amount.toLocaleString("ko-KR")}원</p>
        </div>
    );
}

function Detail({ detail, expenses }) {
    const empl = JSON.parse(sessionStorage.getItem("empl") || "null");
    const is_admin = empl?.is_admin === 1;
    if (!detail) {
        return <p>조회할 예산이 없습니다.</p>;
    }
    return (
        <div className="right">
            <div className="right-detailInfo">
                <h2>{detail.budget_name} 상세</h2>
                <p><span>편성액</span>{detail.budget_amount.toLocaleString("ko-KR")}원</p>
                {is_admin && (
                    <EditDeleteButton txt={"예산"} item={detail} id={detail.budget_id}
                        address={expenses.length > 0 ? "" : "budgets"} editPage={"finance/budgetEdit"} />
                )}
            </div>
            <h3>지출 내역</h3>
            {expenses.length === 0 ? (
                <p>등록된 지출이 없습니다.</p>
            ) : (
                expenses.map(expense => (
                    <div className="right-detaillist" key={expense.transaction_id}>
                        <h3>{expense.transaction_title}</h3>
                        <p><span>지출액</span>{expense.expense_amount.toLocaleString("ko-KR")}원</p>
                        <p><span>날짜</span>{expense.transaction_date?.slice(0, 10)}</p>
                    </div>
                ))
            )}
        </div>
    );
}

export default BudgetManagement;