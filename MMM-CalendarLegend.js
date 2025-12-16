/* Magic Mirror
 * Module: MMM-CalendarLegend
 *
 * By Gemini AI
 */
Module.register("MMM-CalendarLegend", {
    // Default module config
    defaults: {
        calendarsToShow: [], // Empty array means show ALL calendars
        maxColumns: 3,       // Max columns before wrapping
        title: "Calendar Legend"
    },

    start: function () {
        Log.info("Starting module: " + this.name);
        this.calendarList = []; // Will store {name, color}
    },

    // Override socket notification handler to receive calendar data
    // This uses the built-in calendar data processing
    notificationReceived: function(notification, payload, sender) {
        if (notification === "CALENDAR_EVENTS" && sender.name === "calendar") {
            this.updateCalendarList(payload);
        }
    },

    // Process the calendar events to extract unique calendar names and colors
    updateCalendarList: function(events) {
        const uniqueCalendars = {};

        events.forEach(event => {
            const calendarName = event.calendarName;
            const color = event.color; // The calendar module provides the color

            // Only process if we have a name and color, and it's unique
            if (calendarName && color && !uniqueCalendars[calendarName]) {
                // Check if user has restricted the list
                const shouldShow = this.config.calendarsToShow.length === 0 || 
                                   this.config.calendarsToShow.includes(calendarName);

                if (shouldShow) {
                    uniqueCalendars[calendarName] = {
                        name: calendarName,
                        color: color
                    };
                }
            }
        });

        // Convert the map back to an array and check if the list has actually changed
        const newCalendarList = Object.values(uniqueCalendars);

        // Simple check to prevent unnecessary DOM updates
        if (JSON.stringify(this.calendarList) !== JSON.stringify(newCalendarList)) {
            this.calendarList = newCalendarList;
            this.updateDom(500); // Debounce update
        }
    },

    // Override dom generator
    // Helper function to determine high contrast text color (Black or White)
    getContrastColor: function(hexcolor) {
        // Strip the '#' if it exists
        if (hexcolor.startsWith('#')) {
            hexcolor = hexcolor.slice(1);
        }

        // Convert the hex color to RGB
        const r = parseInt(hexcolor.substring(0, 2), 16);
        const g = parseInt(hexcolor.substring(2, 4), 16);
        const b = parseInt(hexcolor.substring(4, 6), 16);

        // Calculate the relative luminance (Y)
        // Formula: 0.2126 * R + 0.7152 * G + 0.0722 * B
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

        // Use a threshold (0.5 is common) to decide if white or black text is better
        return (luminance > 0.5) ? '#000000' : '#FFFFFF';
    },

    // Override dom generator
    getDom: function() {
        const wrapper = document.createElement("div");
        wrapper.className = "calendar-legend-wrapper";

        if (this.calendarList.length === 0) {
            wrapper.innerHTML = (this.loaded) ? this.translate("NO_CALENDARS") : this.translate("LOADING");
            wrapper.className = "dimmed light small";
            return wrapper;
        }

        // Add an optional title
        if (this.config.title) {
            const title = document.createElement("header");
            title.innerHTML = this.config.title;
            title.className = "module-header";
            wrapper.appendChild(title);
        }

        // Create the legend container (grid/flex container)
        const legendContainer = document.createElement("div");
        legendContainer.className = "legend-container";
        legendContainer.style.setProperty('--max-columns', this.config.maxColumns);

        this.calendarList.forEach(calendar => {
            const item = document.createElement("div");
            item.className = "legend-item";
            
            // --- PILL SHAPE IMPLEMENTATION ---
            const backgroundColor = calendar.color;
            const contrastColor = this.getContrastColor(backgroundColor);
            
            // 1. Apply the calendar color as the background of the pill item
            item.style.backgroundColor = backgroundColor;

            // 2. The calendar name text
            const nameSpan = document.createElement("span");
            nameSpan.className = "legend-name";
            nameSpan.innerHTML = calendar.name;
            
            // 3. Apply the calculated contrast color to the text
            nameSpan.style.color = contrastColor;

            // The text span is now the only child of the item (the pill)
            item.appendChild(nameSpan);
            legendContainer.appendChild(item);
        });

        wrapper.appendChild(legendContainer);
        return wrapper;
    },

    // Link the custom CSS file
    getStyles: function () {
        return ["MMM-CalendarLegend.css"];
    }
});