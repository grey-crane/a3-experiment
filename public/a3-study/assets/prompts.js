const circles = d3.select("#container").selectAll("svg circle");
const values = circles.data().map(point => point.z);
const controls = d3.select("#container").insert("div", "svg");
controls.html(`
    <label>Task: <select id="task">
        <option value="max">Maximum</option>
        <option value="min">Minimum</option>
        <option value="mean">Mean</option>
        <option value="median">Median</option>
    </select></label>
    <p id="prompt"></p>
    <form>
        <label>Estimate (0–99): <input type="number" min="0" max="99" step="1" required></label>
        <button type="submit">Submit</button>
    </form>
    <p id="status" role="status"></p>
`);

const questions = {
    max: "Click the point with the largest value.",
    min: "Click the point with the smallest value.",
    mean: "Estimate the average value (0–99). Enter a whole number.",
    median: "Estimate the median value (0–99). Enter a whole number.",
};
const correctAnswers = {
    max: d3.max(values),
    min: d3.min(values),
    mean: d3.mean(values),
    median: d3.median(values),
};
let selectedTask;

function updateTask() {
    selectedTask = controls.select("select").property("value");
    window.lastAnswer = null;
    controls.select("#prompt").text(questions[selectedTask]);
    controls.select("form").property("hidden", selectedTask === "min" || selectedTask === "max");
    controls.select("input").property("value", "");
    controls.selectAll("input, button").property("disabled", false);
    controls.select("#status").text("");
}

// Keep one answer until the task changes
function saveAnswer(answer) {
    if (window.lastAnswer) return;
    const real = correctAnswers[selectedTask];
    window.lastAnswer = {
        viz: "size-only",
        task: selectedTask,
        answer,
        real,
        error: Math.abs(answer - real),
    };
    controls.selectAll("input, button").property("disabled", true);
    controls.select("#status").text("Answer recorded.");
}

circles.on("click", function(event, point) {
    if (selectedTask === "min" || selectedTask === "max") {
        saveAnswer(point.z);
    }
});
controls.select("form").on("submit", function(event) {
    event.preventDefault();
    if (this.reportValidity()) {
        saveAnswer(Number(controls.select("input").property("value")));
    }
});
controls.select("select").on("change", updateTask);
updateTask();