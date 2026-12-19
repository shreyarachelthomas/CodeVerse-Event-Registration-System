import { Link } from "react-router-dom";

function EventCard({ image, title, description }) {
  return (
    <div className="event-card">

      <img src={image} alt={title} />

      <h3>{title}</h3>

      <p>{description}</p>

      <Link to="/register">
        <button className="card-btn">
          Register
        </button>
      </Link>

    </div>
  );
}

export default EventCard;