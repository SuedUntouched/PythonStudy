const button = document.getElementById("action");
const count = document.getElementById("count");
const title = document.getElementById("title");
let n = 0;

button.addEventListener("click", () => {
  n += 1;
  count.textContent = n;
  title.textContent = n % 2 === 0 ? "你好，网页！" : "按钮生效了！";
});
