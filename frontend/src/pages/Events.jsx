import EventCard from "../components/EventCard";

import web from "../assets/images/web.png";
import ai from "../assets/images/ai.png";
import cloud from "../assets/images/cloud.png";
import hack from "../assets/images/hack.png";

function Events() {

  const events = [
    {
      image: web,
      title: "Web Development",
      description:
        "Learn modern frontend and backend development using the latest tools."
    },
    {
      image: ai,
      title: "Artificial Intelligence",
      description:
        "Explore machine learning, generative AI, and intelligent systems."
    },
    {
      image: cloud,
      title: "Cloud Computing",
      description:
        "Discover cloud services, deployment, and scalable applications."
    },
    {
      image: hack,
      title: "Hackathon",
      description:
        "Compete with teams to solve real-world problems and win exciting prizes."
    }
  ];

  return (
    <section className="events">

      <h1>Our Events</h1>

      <div className="event-grid">

        {events.map((event, index) => (
          <EventCard
            key={index}
            image={event.image}
            title={event.title}
            description={event.description}
          />
        ))}

      </div>

    </section>
  );
}

export default Events;