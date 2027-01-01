export default function replication(io, settings = {}) {
  const stats = `cache internal:
 current active connections: 3
 connections created: 4 failed: 0
 cache external:
 current active connections: 3
 connections updated: 6 failed: 1
 8 Pckts sent 7 Pckts recv
 0 Error send 1 Error recv
 0 Malformed msgs 2 Lost msgs`;
  const result = Buffer.from(
    settings.log ?? "Committed 3 new entries\ncommit has taken 0.000300 seconds\n",
  );
  const read = io.readFileSync;
  let offset = 0;
  return {
    io: {
      ...io,
      readFileSync: (file, ...args) =>
        file.includes("nf_conntrack_")
          ? file.endsWith("_count")
            ? "10"
            : (settings.limit ?? "100")
          : read(file, ...args),
      fstatSync: () => ({ size: offset++ % 2 === 0 ? 0 : result.length }),
      readSync: (fd, buffer) => result.copy(buffer),
    },
    run: (args) =>
      args.includes("queue") ? "not enough space errors: 2\nnot enough space errors: 1" : stats,
  };
}
