This is a simple module that shows a calendar legend that matches the calendar name to the colors used in the calendar. You can add the code below to the config.js file.

```{
	module: 'MMM-CalendarLegend',
	position: 'top_right',
	config: {
		// (Optional) Change the title displayed above the legend
		title: "My Calendars", 
		
		// (Optional) Define how many columns the legend should try to fill
		// Note: The total width is still dictated by the region.
		maxColumns: 2, 

		// (Optional) Specify which calendars to show by name (case-sensitive).
		// If left as an empty array [], it shows ALL calendars found.
		calendarsToShow: []
	}
},```