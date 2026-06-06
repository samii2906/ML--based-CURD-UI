let editId = -1;

async function fetchStudents() {

    const response = await fetch('/students');
    const students = await response.json();

    const table = document.getElementById('studentTable');
    table.innerHTML = '';

    students.forEach((student) => {

        table.innerHTML += `
        <tr>

            <td>${student.name}</td>

            <td>${student.marks}</td>

            <td>${student.attendance}</td>

            <td>${student.result}</td>

            <td>

                <button class="edit-btn"
                    onclick="editStudent(${student.id})">
                    Edit
                </button>

                <button class="delete-btn"
                    onclick="deleteStudent(${student.id})">
                    Delete
                </button>

            </td>

        </tr>
        `;
    });
}

async function addStudent() {

    const name = document.getElementById('name').value;

    const marks =
        parseInt(document.getElementById('marks').value);

    const attendance =
        parseInt(document.getElementById('attendance').value);

    if (!name || isNaN(marks) || isNaN(attendance)) {

        alert("Please fill all fields.");
        return;
    }

    const studentData = {
        name,
        marks,
        attendance
    };

    // UPDATE
    if (editId !== -1) {

        await fetch(`/students/${editId}`, {

            method: 'PUT',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(studentData)
        });

        editId = -1;

        document.getElementById("addBtn")
            .innerText = "Add Student";
    }

    // CREATE
    else {

        await fetch('/students', {

            method: 'POST',

            headers: {
                'Content-Type': 'application/json'
            },

            body: JSON.stringify(studentData)
        });
    }

    clearForm();
    fetchStudents();
}

async function deleteStudent(id) {

    const confirmDelete =
        confirm("Are you sure you want to delete this student?");

    if (!confirmDelete)
        return;

    await fetch(`/students/${id}`, {

        method: 'DELETE'
    });

    fetchStudents();
}

async function editStudent(id) {

    const response = await fetch('/students');

    const students = await response.json();

    const student = students.find(
        s => s.id === id
    );

    if (!student)
        return;

    document.getElementById('name').value =
        student.name;

    document.getElementById('marks').value =
        student.marks;

    document.getElementById('attendance').value =
        student.attendance;

    editId = id;

    document.getElementById("addBtn")
        .innerText = "Update Student";
}

function clearForm() {

    document.getElementById('name').value = '';

    document.getElementById('marks').value = '';

    document.getElementById('attendance').value = '';
}

fetchStudents();