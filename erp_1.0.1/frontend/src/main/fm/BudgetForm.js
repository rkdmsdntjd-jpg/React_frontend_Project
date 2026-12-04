import React, { useState } from "react"
import { useLocation } from "react-router-dom";
import { handleSubmit } from "../dependence/Func";

function BudgetForm({ bool }) {
    const today = new Date().toLocaleDateString("sv-SE", { timeZone: "Asia/Seoul" });
    const budget = useLocation().state?.item;
    const [input, setInput] = useState(
        bool ?
            { budget_name: "", budget_amount: "", budget_month: today?.slice(0, 7) } :
            {
                budget_id: budget.budget_id, budget_name: budget.budget_name,
                budget_amount: budget.budget_amount, budget_month: budget.budget_month?.slice(0, 7)
            }
    );
    const handleChange = (e) => { setInput({ ...input, [e.target.name]: e.target.value }); }
    return (
        <div className="input">
            <h1>{bool ? "예산 등록" : "예산 수정"}</h1>
            <div className="input-container">
                <form className="erp-form" onSubmit={(e) => {
                    e.preventDefault();
                    const data = {
                        ...input,
                        budget_name: input.budget_name.trim(),
                        budget_amount: Number(input.budget_amount),
                        budget_month: input.budget_month + "-01",
                    };
                    handleSubmit({
                        data: data, bool: bool, saveAdress: "saveBudgets", updateAdress: "updateBudgets",
                        mainPage: "finance/budgetManagement", txt: "예산"
                    });
                }}>
                    <div className="inputform">
                        <label htmlFor="budget_name">예산 항목</label>
                        <div className="input-data">
                            <input type="text" name="budget_name" value={input.budget_name}
                                onChange={handleChange} required />
                        </div>
                    </div>
                    <div className="inputform">
                        <label htmlFor="budget_amount">예산 금액</label>
                        <div className="input-data">
                            <input type="number" name="budget_amount" value={input.budget_amount}
                                onChange={handleChange} min="0" step="1" required />
                        </div>
                    </div>
                    <div className="inputform">
                        <label>적용할 달</label>
                        <div className="input-data">
                            <input type="month" name="budget_month" value={input.budget_month} onChange={handleChange} required/>
                        </div>
                    </div>
                    <button className="input-submit">{bool ? "수정 저장" : "예산 등록"}</button>
                </form>
            </div>
        </div>
    )
}

export default BudgetForm;