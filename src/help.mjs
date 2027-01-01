export default function writeHelp(write) {
  write("Usage: core-cli [--help|--version]");
  write("       core-cli preflight");
  write("       core-cli manifest <validate|plan|adopt>");
  write("       core-cli bootstrap plan");
  write("       core-cli catalog");
  write("       core-cli compare <partner repo>");
  write("       core-cli status [component] [--repo <path>] [--json] [--local]");
  write("       core-cli reload [component] [--repo <path>]");
  write("Validate, inspect, and operate configured router components.");
  write("--help     Print this help.");
  write("--version  Print the package version.");
  write("No arguments print this help.");
  write("preflight  Check this router repository.");
  write("manifest   Validate offline, plan local changes or propose adoption in this directory.");
  write(
    "bootstrap plan  Print the same local plan before installation. Neither command writes files.",
  );
  write("catalog    List configured router components.");
  write("compare    Check this repository against its HA partner.");
  write("status     Read the dashboard. Use --local for systemd or --json for structured output.");
  write("reload     Run configured systemd reload or restart actions.");
  write("--repo     Use a router repository path. The default is the current directory.");
  write("           Relative paths start from the current directory.");
  write("Use --help or --version alone.");
  write("Other invalid arguments log an error and set exit code 2.");
  write("Validation, status, or reload failures set exit code 1.");
  write("       core-cli ha <status|check|switchover|verify|history>");
  write("       core-cli ha maintenance <enter|exit>");
  write("       core-cli election <group>");
  write("       core-cli routing <check|reconcile|withdraw>");
  write("       core-cli transition <group> <master|backup|fault|stop|address> <milliseconds>");
  write("       core-cli transition <group> <recover|maintenance|resume>");
  write("       core-cli dhcp <check|reconcile> <WAN interface> <virtual IPv4 address>");
  write("dhcp       Check or reconcile the WAN reservation service.");
  write("       core-cli route <check|repair>");
  write("route      Check the WAN default route or repair approved differences locally.");
  write("       core-cli enroll <router> <HTTPS origin>");
  write("enroll     Create a local credential and print its verifier as JSON.");
  write("       core-cli access [read|deploy|maintenance|recovery] [--repo <path>]");
  write("access     Check one permission over HTTPS. The default is read. Print JSON.");
  write("Unknown components and invalid command arguments set exit code 2.");
}
