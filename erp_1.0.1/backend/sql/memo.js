// 예산 항목 업데이트
router.patch("/budgets/:budget_id", (req, res) => {
    const { budget_id } = req.params;
    const { budget_name, budget_amount } = req.body;
    const sql = `
        UPDATE budgets
        SET budget_name = ?, budget_amount = ?
        WHERE budget_id = ?
    `;
    update(sql, [budget_name.trim(), budget_amount, budget_id], res);
});

// 수입 / 지출 수정
router.patch("/transactions/:transaction_id", (req, res) => {
    const { transaction_id } = req.params;
    const {
        transaction_title,
        amount,
        transaction_date,
        memo,
        project_id,
        budget_id
    } = req.body;

    const sql = `
  UPDATE financial_transactions AS f
  SET transaction_title = ?,
      amount = ?,
      transaction_date = ?,
      memo = ?,
      project_id = ?,
      budget_id = ?
  WHERE f.transaction_id = ?
    AND (
      (
        f.transaction_type = 'INCOME'
        AND ? IS NOT NULL
        AND ? IS NULL
      )
      OR
      (
        f.transaction_type = 'EXPENSE'
        AND EXISTS (
          SELECT 1
          FROM budgets AS b
          WHERE b.budget_id = ?
            AND b.budget_month = ?
        )
      )
    )
`;

    const values = [
        transaction_title.trim(),
        amount,
        transaction_date,
        memo || null,
        project_id ?? null,
        budget_id ?? null,
        transaction_id,

        project_id ?? null,
        budget_id ?? null,

        budget_id ?? null,
        `${transaction_date.slice(0, 7)}-01`
    ];

    update(sql, values, res);
});
// HRM(인적자원관리)-------------------------------------------

//부서 수정
router.put("/departments/:id", (req, res) => {
    const { department_name } = req.body;
    const { id } = req.params;

    const sql = "update departments set department_name = ? where department_id = ?";
    const values = [department_name, id]

    update(sql, values, res)
});

// 근태 기록 수정
router.put("/attendance/:id", (req, res) => {
    const { id } = req.params;
    const {
        check_in,
        check_out,
        attendance_status
    } = req.body;

    const sql = `
        UPDATE h_attendance
        SET  check_in = ?,
            check_out = ?,
            attendance_status = ?
        WHERE attendance_id = ?
    `;

    const values = [
        check_in || null,
        check_out || null,
        attendance_status,
        id
    ];

    update(sql, values, res);
});

//직원 정보 수정
router.put("/employees/:id", (req, res) => {
    const { id } = req.params;
    const {
        name, phone, email, address, department_id, position, employment_type, hire_date, employment_status
    } = req.body;

    db.beginTransaction((err) => {
        if (err) return res.status(500).send("직원 수정 실패");

        //계정 정보 수정
        const identitySql = `
        update identities
        set identity_name = ?, identity_email = ?
        where identity_id = ?`;

        db.query(identitySql, [name, email, id], (err) => {
            if (err) {
                return db.rollback(() => {
                    if (err.code === "ER_DUP_ENTRY") {
                        return res.status(409).send("이미 등록된 이메일입니다.");
                    }
                    res.status(500).send("계정 정보 수정 실패");
                });
            }

            //인사정보 수정
            const employeeSql = `
            update employees
            set phone = ?, address =?, department_id = ?,
            position = ?, employment_type = ?, hire_date = ?, employment_status = ?
            where employee_id = ?`;

            const values = [
                phone, address, department_id, position, employment_type, hire_date || null,
                employment_status, id
            ];

            db.query(employeeSql, values, (err) => {
                if (err) {
                    return db.rollback(() => {
                        res.status(500).send("직원 정보 수정 실패");
                    });
                }
                db.commit((err) => {
                    if (err) {
                        return db.rollback(() => {
                            res.status(500).send("직원 수정 실패");
                        });
                    }
                    res.send("직원 수정 성공")
                })
            })
        })
    })

});

// 직원 퇴사 처리
router.put("/employees/:id/resign", (req, res) => {
    const { id } = req.params;

    const sql = `
        UPDATE employees
        SET employment_status = '퇴사',
            resignation_date = CURDATE()
        WHERE employee_id = ?
    `;
    const values = [id];

    update(sql, values, res)
});

//연차 반려
router.put("/leave/:id/reject", (req, res) => {
    const { id } = req.params;

    const sql = `
        update h_leave_requests
        set request_status = '반려',
            processed_at = NOW()
        where request_id = ?
            and request_status = '대기'
    `;

    const values = [id]

    update(sql, values, res)
});

// 연차 승인
router.put("/leave/:id/approve", (req, res) => {
    const { id } = req.params;

    db.beginTransaction((err) => {
        if (err) {
            return res.status(500).send("승인 처리 실패");
        }

        // 1. 연차 신청 정보 조회
        const sql1 = `
            SELECT employee_id, leave_days,
                   YEAR(leave_start_date) AS leave_year
            FROM h_leave_requests
            WHERE request_id = ?
              AND request_status = '대기'
            FOR UPDATE
        `;

        db.query(sql1, [id], (err, leaveResult) => {
            if (err || leaveResult.length === 0) {
                return db.rollback(() => {
                    res.status(400).send("승인할 수 없는 신청입니다.");
                });
            }

            const leave = leaveResult[0];

            // 2. 잔여 연차 조회
            const sql2 = `
                SELECT total_days
                FROM h_leave_balances
                WHERE employee_id = ?
                  AND leave_year = ?
                FOR UPDATE
            `;

            db.query(sql2, [leave.employee_id, leave.leave_year], (err, balanceResult) => {
                if (err || balanceResult.length === 0) {
                    return db.rollback(() => {
                        res.status(400).send("연차 잔여 정보를 찾을 수 없습니다.");
                    });
                }

                if (Number(balanceResult[0].total_days) < Number(leave.leave_days)) {
                    return db.rollback(() => {
                        res.status(400).send("잔여 연차가 부족합니다.");
                    });
                }

                // 3. 잔여 연차 차감
                const sql3 = `
                    UPDATE h_leave_balances
                    SET total_days = total_days - ?
                    WHERE employee_id = ?
                      AND leave_year = ?
                `;

                db.query(sql3, [
                    leave.leave_days,
                    leave.employee_id,
                    leave.leave_year
                ], (err) => {
                    if (err) {
                        return db.rollback(() => {
                            res.status(500).send("연차 차감 실패");
                        });
                    }

                    // 4. 신청 상태 승인으로 변경
                    const sql4 = `
                        UPDATE h_leave_requests
                        SET request_status = '승인',
                            approved_by = ?,
                            processed_at = NOW()
                        WHERE request_id = ?
                          AND request_status = '대기'
                    `;
                    db.query(sql4, [req.body.empid, id], (err, result) => {
                        if (err || result.affectedRows === 0) {
                            return db.rollback(() => {
                                res.status(500).send("승인 처리 실패");
                            });
                        }

                        // 5. 모든 작업 성공 시 저장
                        db.commit((err) => {
                            if (err) {
                                return db.rollback(() => {
                                    res.status(500).send("승인 처리 실패");
                                });
                            }

                            res.send("승인 처리 완료");
                        });
                    });
                });
            });
        });
    });
});