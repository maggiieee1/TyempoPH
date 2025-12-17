function fetchLocationName(latitude, longitude) {
    const geoApiUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`;

    return fetch(geoApiUrl)
        .then(response => response.json())
        .then(data => {
            if (data && data.address) {
                if (data.address.country !== "Philippines") {
                    throw new Error("Location outside the Philippines is not allowed. Please enter a location within the Philippines.");
                }
                return data.address.city || data.address.municipality || data.display_name;
            } else {
                throw new Error("Location details not found.");
            }
        })
        .catch(error => {
            console.error("Error fetching location name:", error);
            throw error;
        });
}

// Fetch coordinates and location name
function fetchCoordinates() {
    const locationInput = document.getElementById("locationInput").value.trim();

    if (!locationInput) {
        showError("Please enter a valid location!");
        return;
    }

    getCoordinates(locationInput)
        .then(coordinates => {
            console.log("Fetched coordinates:", coordinates);
            clearError();
            localStorage.setItem('latitude', coordinates.latitude);
            localStorage.setItem('longitude', coordinates.longitude);

            fetchLocationName(coordinates.latitude, coordinates.longitude)
                .then(locationName => {
                    localStorage.setItem('locationName', locationName);
                    window.location.href = 'tyempoph.html';
                })
                .catch(error => {
                    showError(error.message);
                });
        })
        .catch(error => {
            console.error("Error:", error.message);
            showError(error.message);
        });
}

// The getCoordinates function to fetch the coordinates
function getCoordinates(locationName) {
    if (!locationName.trim()) {
        return Promise.reject(new Error('Please enter a valid location.'));
    }

    const geoApiUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationName)}`;

    return fetch(geoApiUrl)
        .then(response => response.json())
        .then(data => {
            console.log("API response data:", data);

            if (data.length > 0) {
                return {
                    latitude: data[0].lat, 
                    longitude: data[0].lon
                };
            } else {
                throw new Error('Location not found. Please check your input.');
            }
        })
        .catch(error => {
            console.log("Error while fetching coordinates:", error);
            throw new Error(`${error.message}`);
        });
}

function showError(message) {
    const errorDiv = document.getElementById("error-message");
    errorDiv.textContent = message;
}

function clearError() {
    const errorDiv = document.getElementById("error-message");
    errorDiv.textContent = '';
}
