var builder = DistributedApplication.CreateBuilder(args);

var externalConnectionString = builder.Configuration["ConnectionStrings:people-analytics"];
var api = builder.AddProject<Projects.PeopleAnalyticsAspire_Api>("api")
    .WithHttpEndpoint(port: 3000, name: "http");

if (!string.IsNullOrWhiteSpace(externalConnectionString))
{
    var postgres = builder.AddConnectionString("people-analytics", externalConnectionString);
    api = api.WithReference(postgres);
}
else
{
    var postgres = builder.AddPostgres("postgres")
        .WithPgAdmin()
        .AddDatabase("people-analytics");
    api = api.WithReference(postgres);
}

var frontend = builder.AddViteApp("frontend", "../frontend")
    .WithHttpEndpoint(port: 5173, env: "PORT")
    .WithReference(api)
    .WithEnvironment("VITE_API_URL", "http://localhost:3000/api")
    .WithEnvironment("VITE_USE_MOCK", "false");

builder.Build().Run();
