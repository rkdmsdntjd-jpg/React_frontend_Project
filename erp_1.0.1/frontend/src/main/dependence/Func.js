import React from "react";
import axios from "axios";

export function handleSubmit({ data, bool, saveAdress, updateAdress, mainPage, txt }) {
    const request = bool
        ? axios.post(`/${saveAdress}`, data)
        : axios.put(`/${updateAdress}`, data);
    request.then(res => {
        console.log("응답:", res.data);
        alert(bool ? txt + " 추가 완료" : txt + " 수정 완료");
        window.location.replace(`/main/${window.location.pathname.split("/")[2]}/${mainPage}`);
    }).catch(err => console.log("요청 오류:", err));
}
export function handleSubmitImg({ data, formData, saveAdress, updateAdress, mainPage, bool, txt }) {
    Promise.all([
        axios.post("/uploadImg", formData),
        bool ? axios.post(`/${saveAdress}`, data) : axios.put(`/${updateAdress}`, data)
    ]).then(([imgRes, saveRes]) => {
        console.log("이미지 응답", imgRes.data, "/데이터 응답:", saveRes.data);
        alert(bool ? txt + " 추가 완료" : txt + " 수정 완료");
        window.location.replace(`/main/${window.location.pathname.split("/")[2]}/${mainPage}`);
    }).catch(err => console.log("요청 오류:", err));
}