const express = require("express");
const db = require("../db");
const router = express.Router();

function update(sql, value, res) {
    db.query(sql, value, (err, data) => {
        if (err)
            return res.status(500).json({ result: "UpdateError" });
        return res.json({ result: "success" });
    });
}
//프로젝트--------------------------------------------------------
//프로젝트 업데이트
router.put("/updateProject", (req, res) => {
    const sql = "UPDATE projects SET project_name=?, project_manager=?, project_start_date=?, project_end_date=?, project_progress=?, project_status=? WHERE project_id=?";
    const value = [req.body.project_name, req.body.project_manager, req.body.project_start_date, req.body.project_end_date, req.body.project_progress, req.body.project_status, req.body.project_id];
    update(sql, value, res);
});
//업무 업데이트
router.put("/updateTask", (req, res) => {
    const sql = "UPDATE tasks SET task_name=?,task_priority=?, task_manager=?, task_start=?, task_end=?, task_progress=?, project_id=? WHERE task_id=?";
    const value = [req.body.tname, req.body.priority, req.body.manager, req.body.start, req.body.end, req.body.progress, req.body.projectId, req.body.tid];
    update(sql, value, res);
});
//진행도 저장1. 체크리스트 업데이트
router.put("/updatechecklist", (req, res) => {
    const sql = "UPDATE task_checklists SET complete = ? WHERE list_number = ?";
    const checks = Object.entries(req.body.checks);
    let count = 0;
    checks.forEach(([key, value]) => {
        db.query(sql, [value, key], (err, data) => {
            if (err)
                return res.status(500).json({ result: "UpdateError" });
            count++;
            if (count === checks.length)
                return res.json({ result: "success" });
        });
    });
});
//진행도 저장2. 프로젝트 진행률, 업무진행률 업데이트
router.put("/updatetaskProgress", (req, res) => {
    const sql1 = "UPDATE tasks SET task_progress = ? WHERE task_id = ?";
    const value1 = [req.body.progress, req.body.tid];
    db.query(sql1, value1, (err, data) => {
        if (err)
            return res.status(500).json({ result: "UpdateError" });
        const sql2 = "UPDATE projects SET project_progress = ? WHERE project_id = ?";
        const value2 = [req.body.p_progress, req.body.pid];
        update(sql2, value2, res);
    });
});
//일정관리--------------------------------------------------------
router.put("/updateSchedule", (req, res) => {
    const sql = "UPDATE schedules SET s_content = ?, s_date = ?, hidden = ? WHERE schedule_id = ?";
    const value = [req.body.content, req.body.s_date, req.body.hidden, req.body.sid];
    update(sql, value, res);
});
//커뮤니티--------------------------------------------------------
//댓글 수정
router.put('/comments/:id', (req, res) => {
    const sql = "UPDATE comments SET comment_content = ? WHERE comment_id = ? AND employee_id = ?"
    const value = [req.body.content, req.params.id, req.body.empid];
    update(sql, value, res);
});
//게시글 수정
router.put('/editposts', (req, res) => {
    const sql = `UPDATE posts
                SET post_title = ?,
                    board_type = ?,
                    post_type = ?,
                    is_secret = ?,
                    post_content = ?
                WHERE post_id = ?`;
    const value = [
        req.body.title,
        req.body.boardType,
        req.body.postType,
        req.body.isSecret ? 1 : 0,
        req.body.content,
        req.body.id
    ];
    update(sql, value, res);
});
//고객관리--------------------------------------------------------
//문의 수정
router.put("/updateInq", (req, res) => {
    const sql = `UPDATE inquiries SET
                customer_id = ?,
                employee_id = ?,
                inquiry_title = ?,
                inquiry_details = ?,
                consultation_notes = ?,
                inquiry_status = ?,
                source_channel  = ?
                WHERE inquiry_id = ?`;
    const value = [
        req.body.custId,
        req.body.empId || null,
        req.body.inqTitle,
        req.body.inqDetail,
        req.body.notes || null,
        req.body.status || null,
        req.body.channel || null,
        req.body.inqId
    ];
    update(sql, value, res);
});
// 프로젝트 요청 수정
router.put("/updatereq", (req, res) => {
    const sql = `UPDATE project_requests SET
                customer_id = ?,
                request_title = ?,
                requirements = ?,
                desired_due_date = ?,
                project_request_status = ?
                WHERE project_request_id = ?`;
    const value = [
        req.body.custId,
        req.body.title,
        req.body.requirement,
        req.body.date,
        req.body.status,
        req.body.prid
    ]
    update(sql, value, res);
});
//이커머스--------------------------------------------------------
//상품 업데이트
router.put("/updateProduct", (req, res) => {
    const sql = `UPDATE products SET
                category = ?,
                product_name = ?,
                product_description = ?,
                product_price = ?
                WHERE product_id = ?`;
    const value = [
        req.body.cate,
        req.body.pdname,
        req.body.description,
        req.body.price,
        req.body.pdid
    ]
    update(sql, value, res);
});
//주문 업데이트
router.put("/updateOrder", (req, res) => {
    const sql = `UPDATE orders SET order_status = ? WHERE order_id = ?`;
    const value = [req.body.status, req.body.id];
    update(sql, value, res);
});
//리뷰 업데이트
router.put("/updateReview", (req, res) => {
    const sql = `UPDATE reviews
                SET admin_reply = ?,
                replied_at = CURRENT_TIMESTAMP
                WHERE review_id = ?`;
    const value = [req.body.reply, req.body.id];
    update(sql, value, res);
});
//홈페이지 데이터 업데이트(여러개의 행 업데이트)
router.put("/updateStore", (req, res) => {
    const sql = "UPDATE store_layout SET content_text = ?, show_item = ?, image_path = COALESCE(?, image_path) WHERE layout_id = ?";
    const items = req.body.storeData;
    let count = 0;
    if (items.length === 0)
        return res.json({ result: "success" });
    items.forEach(item => {
        db.query(sql, [item.content_text, item.show_item, item.image_path, item.layout_id], (err, data) => {
            if (err) {
                console.log("SQL 오류:", err);
                return res.status(500).json({ result: "UpdateError" });
            }
            count++;
            if (count === items.length)
                return res.json({ result: "success" });
        });
    });
});
//결함관리--------------------------------------------------------
//테스트 업데이트
router.put("/updateTest", (req, res) => {
    const sql = `UPDATE qa_test
                SET project_id=?, employee_id=?, title=?, steps=?, expected=?
                WHERE test_id=?`;
    const value = [
        req.body.project_id, req.body.employee_id,
        req.body.title, req.body.steps, req.body.expected,
        req.body.test_id
    ];
    update(sql, value, res);
});
//테스트 결과 업데이트
router.put("/updateResult", (req, res) => {
    const sql = `UPDATE qa_result
                SET test_id=?, employee_id=?, actual=?, outcome=?, executed_on=?, test_version=test_version+1
                WHERE result_id=?`;
    const value = [
        req.body.test_id, req.body.employee_id,
        req.body.actual, req.body.outcome, req.body.executed_on,
        req.body.result_id
    ];
    update(sql, value, res);
});
//테스트 결함 업데이트
router.put("/updateDefect", (req, res) => {
    const sql = `UPDATE qa_defect
                SET test_id=?, employee_id=?, title=?, description=?,
                    severity=?, status=?, resolution=?, version=version+1
                WHERE defect_id=?`;
    const value = [
        req.body.test_id, req.body.employee_id,
        req.body.title, req.body.description,
        req.body.severity, req.body.status,
        req.body.resolution, req.body.defect_id
    ];
    update(sql, value, res);
});
//재무관리--------------------------------------------------------
router.put("/updateBudgets", (req, res) => {
    const value = [ req.body.budget_name, req.body.budget_amount, req.body.budget_id]
    const sql = `UPDATE budgets
                SET budget_name = ?, budget_amount = ?
                WHERE budget_id = ?`;
    update(sql, value, res);
});

module.exports = router;
