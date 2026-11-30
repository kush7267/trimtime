
const bookingForm = document.getElementById("bookingForm");
const bookingList = document.getElementById("bookingList");
const message = document.getElementById("message");

const nameInput = document.getElementById("name");
const phoneInput = document.getElementById("phone");
const serviceInput = document.getElementById("serviceChoice");
const dateInput = document.getElementById("date");
const addressInput = document.getElementById("address");

const locationButton = document.getElementById("locationButton");
const locationStatus = document.getElementById("locationStatus");

const welcomeScreen = document.getElementById("welcomeScreen");
const enterButton = document.getElementById("enterButton");


// Set today's date as the minimum booking date

let today = new Date();
let year = today.getFullYear();
let month = today.getMonth() + 1;
let day = today.getDate();

if (month < 10) {
    month = "0" + month;
}

if (day < 10) {
    day = "0" + day;
}

dateInput.min = year + "-" + month + "-" + day;


// Get bookings from local storage

function getBookings() {
    let bookings = localStorage.getItem("trimTimeBookings");

    if (bookings == null) {
        return [];
    }

    return JSON.parse(bookings);
}


// Show all bookings on the page

function showBookings() {
    let bookings = getBookings();

    bookingList.innerHTML = "";

    if (bookings.length == 0) {
        bookingList.innerHTML = "<p>No bookings yet.</p>";
        return;
    }

    bookings.forEach(function (booking) {
        let card = document.createElement("div");
        card.className = "booking-card";

        let heading = document.createElement("h3");
        heading.textContent = booking.name;

        let details = document.createElement("p");
        details.textContent =
            "Service: " + booking.service +
            " | Barber: " + booking.barber +
            " | Date: " + booking.date;

        let address = document.createElement("p");
        address.textContent = "Address: " + booking.address;

        let cancelButton = document.createElement("button");
        cancelButton.textContent = "Cancel Booking";
        cancelButton.className = "cancel-btn";
        cancelButton.setAttribute("data-id", booking.id);

        card.appendChild(heading);
        card.appendChild(details);
        card.appendChild(address);
        card.appendChild(cancelButton);

        bookingList.appendChild(card);
    });
}


// Select barber

let barberInputs = document.querySelectorAll('input[name="barber"]');

barberInputs.forEach(function (barber) {
    barber.addEventListener("change", function () {
        console.log("Barber selected:", barber.value);
    });
});


// Get current location

locationButton.addEventListener("click", function () {
    if (navigator.geolocation) {
        locationStatus.textContent = "Getting your location...";

        navigator.geolocation.getCurrentPosition(
            function (position) {
                let latitude = position.coords.latitude;
                let longitude = position.coords.longitude;

                addressInput.value =
                    "Latitude: " + latitude +
                    ", Longitude: " + longitude;

                locationStatus.textContent = "Location added successfully.";
            },

            function () {
                locationStatus.textContent =
                    "Unable to get location. Please enter address manually.";
            }
        );
    } else {
        locationStatus.textContent =
            "Location is not supported by your browser.";
    }
});


// Submit booking form

bookingForm.addEventListener("submit", function (event) {
    event.preventDefault();

    let name = nameInput.value;
    let phone = phoneInput.value;
    let service = serviceInput.value;
    let date = dateInput.value;
    let address = addressInput.value;

    let selectedBarber = document.querySelector(
        'input[name="barber"]:checked'
    );

    if (selectedBarber == null) {
        message.textContent = "Please select a barber.";
        return;
    }

    if (address == "") {
        message.textContent = "Please enter your address.";
        return;
    }

    let barber = selectedBarber.value;

    let newBooking = {
        id: Date.now(),
        name: name,
        phone: phone,
        service: service,
        barber: barber,
        date: date,
        address: address
    };

    let bookings = getBookings();

    bookings.push(newBooking);

    localStorage.setItem(
        "trimTimeBookings",
        JSON.stringify(bookings)
    );

    message.textContent = "Your booking has been saved!";

    bookingForm.reset();

    showBookings();
});


// Cancel booking

bookingList.addEventListener("click", function (event) {
    if (event.target.classList.contains("cancel-btn")) {
        let bookingId = event.target.getAttribute("data-id");

        let bookings = getBookings();

        let updatedBookings = bookings.filter(function (booking) {
            return booking.id != bookingId;
        });

        localStorage.setItem(
            "trimTimeBookings",
            JSON.stringify(updatedBookings)
        );

        message.textContent = "Booking cancelled.";

        showBookings();
    }
});


// Welcome screen button

enterButton.addEventListener("click", function () {
    welcomeScreen.classList.add("hide");
});


// Display saved bookings when page opens

showBookings();
