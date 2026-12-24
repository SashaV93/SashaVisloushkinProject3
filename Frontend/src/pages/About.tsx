export function About() {
    return (
        <section className="panel wide about">
            <h1>About</h1>
            <p>
                Vacations is a system for browsing vacation packages around the world. Registered users can view the
                vacations, like their favorites, filter the list, get an AI recommendation for any destination and ask
                questions about the vacations in the database. Admins manage the vacations and follow the number of likes
                in a report that can be downloaded as a CSV file.
            </p>
            <h2>Technologies</h2>
            <p>React, TypeScript, Node.js, Express, MySQL, Model Context Protocol (MCP) and Docker.</p>
            <h2>Developer</h2>
            <p>
                Sasha Visloushkin<br />
                <a href="https://github.com/SashaV93" target="_blank" rel="noreferrer">github.com/SashaV93</a>
            </p>
            <p className="note">Full Stack Web Developer course, John Bryce. Project 3.</p>
        </section>
    );
}
