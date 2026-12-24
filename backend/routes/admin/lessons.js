// Admin: list, add, edit and delete lessons
const createCrudRouter = require("./crudRouter");
const { parseId, parseWhole, requireText, optionalText } = require("../../utils/validation");

// Checks and cleans a lesson sent from the admin form
function readLesson(body = {}) {
    return {
        lesson_order: parseWhole(body.lesson_order, "Lesson order", 1, 999),
        course_id: parseId(body.course_id, "course"),
        title: requireText(body.title, "Title", { min: 3, max: 150 }),
        content: requireText(body.content, "Content", { min: 10, max: 20000 }),
        code_example: optionalText(body.code_example, "Code example", { max: 20000 })
    };
}

// Build the four routes by filling in the options
module.exports = createCrudRouter({
    table: "lessons",
    columns: "id, course_id, title, content, code_example, lesson_order, updated_at, courses(title)",
    order: ["course_id", "lesson_order", "id"],
    one: "lesson", many: "lessons",
    label: "Lesson", added: "Lesson created.",
    read: readLesson,
    client: req => req.db        // the admin's own connection, so the database checks once more that they are an admin
});
