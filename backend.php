<?php
header("Access-Control-Allow-Origin: *"); // Allow CORS

$servername = "127.0.0.1";
$username = "root"; // Change if needed
$password = ""; // Change if needed
$dbname = "prototype_db";

// Connect to DB
$conn = new mysqli($servername, $username, $password, $dbname);
if ($conn->connect_error) {
    die("Connection failed: " . $conn->connect_error);
}

$search = isset($_GET['search']) ? $conn->real_escape_string($_GET['search']) : '';

$sql = "SELECT * FROM prototype_table 
        WHERE description LIKE '%$search%'";

$result = $conn->query($sql);

if ($result->num_rows > 0) {
    while ($row = $result->fetch_assoc()) {
        echo "<div class='p-4 border rounded shadow'>";
        echo "<h3 class='font-bold'>" . htmlspecialchars($row['code']) . " - " . htmlspecialchars($row['title']) . "</h3>";
        echo "<p>" . htmlspecialchars($row['description']) . "</p>";
        echo "</div>";
    }
} else {
    echo "<p>No results found.</p>";
}

$conn->close();
?>
