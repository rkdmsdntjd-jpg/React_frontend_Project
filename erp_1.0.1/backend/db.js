const mysql = require("mysql2");

const db = mysql.createConnection({
    host: "localhost",
    port: 3306,
    user: "myuser",
    password: "1111",
    database: "mydbproject",
    dateStrings: true
});

db.connect((err) => {
    if (err) {
        console.log("DB연결 실패");
        console.log("오류 코드 : ", err.code);
        console.log("오류 내용 : ", err.message);
    } else {
        console.log("DB연결 성공");
    }
});

module.exports = db;
