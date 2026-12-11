# m20tool m20_run's watch on a running hosted m20 run, with the dimos checkout's Python: exits (code 3) once a Host
# that holds one of the run's fragments drops its liveliness token (rebooted, dimos-host restarted), or says the
# fragment is no longer running, so m20_run stops the run and systemd starts a fresh one once the Host is back.
# argv: <run_id> <zenoh connect endpoint>
import sys
import threading

import zenoh

from dimos.hosted.client import HostClient, discover_host_ids, root_rpc
from dimos.hosted.protocol import HOST_LIVELINESS_KEY

run_id, connect = sys.argv[1], sys.argv[2]
prefix, _, suffix = HOST_LIVELINESS_KEY.partition("{host_id}")
lost: list[str] = []
gone = threading.Event()


def say(line: str) -> None:
    print(f"m20_run: {line}", flush=True)


with root_rpc([connect]) as rpc:
    clients = {host_id: HostClient(rpc, host_id, timeout=10.0) for host_id in discover_host_ids(rpc, 5.0)}
    names: dict[str, str] = {}
    for host_id, client in clients.items():
        try:
            if client.status(run_id).state == "running":
                names[host_id] = client.describe().name
        except Exception:
            pass
    if not names:
        say(f"watch: no Host reports a fragment of {run_id}")
        sys.exit(3)

    def on_token(sample: zenoh.Sample) -> None:
        host_id = str(sample.key_expr).removeprefix(prefix).removesuffix(suffix)
        if sample.kind == zenoh.SampleKind.DELETE and host_id in names:
            lost.append(f"Host {names[host_id]} went away (its liveliness token dropped)")
            gone.set()

    subscriber = rpc.session.liveliness().declare_subscriber(HOST_LIVELINESS_KEY.format(host_id="*"), on_token)
    say(f"watch: {run_id}'s fragments on {', '.join(sorted(names.values()))}")
    # the token covers a Host going away; asking each Host covers a fragment that exits under a live Host (the Host
    # reaps it on its own 5 s watch)
    while not gone.wait(5.0):
        for host_id, name in names.items():
            try:
                status = clients[host_id].status(run_id)
            except Exception:
                continue
            if status.state != "running":
                lost.append(f"Host {name} says the fragment is {status.state}: {status.error or ''}")
                gone.set()
    subscriber.undeclare()
say(f"watch: {'; '.join(lost)}")
sys.exit(3)
