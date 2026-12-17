
def predict_connection_risk(
    arrival_time,
    departure_time,
    delay_minutes,
    transfer_minutes
):
    arrival_hours, arrival_mins = map(int, arrival_time.split(":"))
    departure_hours, departure_mins = map(int, departure_time.split(":"))

    arrival = arrival_hours * 60 + arrival_mins
    departure = departure_hours * 60 + departure_mins

    # Handle a connection crossing midnight
    if departure < arrival:
        departure += 1440

    estimated_arrival = arrival + delay_minutes
    remaining_time = departure - estimated_arrival
    safety_buffer = remaining_time - transfer_minutes

    if safety_buffer <= 0:
        risk = "Likely Missed"
        guidance = "Insufficient estimated transfer time. Consider an alternative connection."
    elif safety_buffer < 15:
        risk = "High Risk"
        guidance = "Very tight connection. Consider a safer alternative."
    elif safety_buffer < 30:
        risk = "Medium Risk"
        guidance = "Monitor your first train and prepare for a quick transfer."
    else:
        risk = "Low Risk"
        guidance = "Reasonable estimated safety buffer. Continue monitoring."

    return {
        "estimated_arrival": f"{(estimated_arrival % 1440) // 60:02d}:{estimated_arrival % 60:02d}",
        "remaining_minutes": remaining_time,
        "safety_buffer": safety_buffer,
        "risk": risk,
        "guidance": guidance
    }


if __name__ == "__main__":
    result = predict_connection_risk(
        "10:00",
        "11:00",
        35,
        15
    )

    print("Fog Mode Prediction")
    print(result)
