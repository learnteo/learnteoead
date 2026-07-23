import Link from "next/link";
import { getUser } from "@/lib/auth";
import { logoutAction } from "@/lib/actions";
import ThemeToggle from "./ThemeToggle";

export default async function Header() {
  const user = await getUser();

  return (
    <header
      className="no-print"
      style={{
        borderBottom: "1px solid var(--border)",
        background: "color-mix(in srgb, var(--bg) 85%, transparent)",
        backdropFilter: "blur(8px)",
        position: "sticky",
        top: 0,
        zIndex: 40,
      }}
    >
      <div
        className="container-page"
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 64,
          gap: 12,
        }}
      >
        <Link
          href={user ? "/painel" : "/"}
          style={{ display: "flex", alignItems: "center", gap: 10, flexShrink: 0 }}
        >
          <span
            aria-hidden
            style={{
              width: 34,
              height: 34,
              borderRadius: 9,
              background: "linear-gradient(135deg, var(--primary), var(--accent))",
              display: "grid",
              placeItems: "center",
              color: "#fff",
              fontWeight: 800,
              fontFamily: "var(--font-serif)",
            }}
          >
            L
          </span>
          <span
            className="serif"
            style={{ fontWeight: 700, fontSize: "1.15rem" }}
          >
            LearnTeo
          </span>
        </Link>

        <form
          action="/buscar"
          method="get"
          style={{
            flex: 1,
            maxWidth: 320,
            minWidth: 0,
            display: "none",
          }}
          className="header-search"
        >
          <input
            type="search"
            name="q"
            className="input"
            placeholder="Buscar…"
            aria-label="Buscar"
            style={{
              padding: "7px 12px",
              fontSize: "0.88rem",
              height: 36,
            }}
          />
        </form>

        <nav
          style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}
        >
          <Link href="/buscar" className="btn btn-ghost btn-sm header-search-mobile">
            Buscar
          </Link>
          {user ? (
            <>
              <Link href="/painel" className="btn btn-ghost btn-sm">
                Meu painel
              </Link>
              {user.role === "admin" && (
                <Link href="/admin" className="btn btn-ghost btn-sm">
                  Admin
                </Link>
              )}
              <Link
                href="/perfil"
                className="chip"
                title={`${user.email} · editar perfil`}
                style={{ maxWidth: 180 }}
              >
                {user.avatar_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={user.avatar_url}
                    alt=""
                    width={20}
                    height={20}
                    style={{
                      width: 20,
                      height: 20,
                      borderRadius: "50%",
                      objectFit: "cover",
                    }}
                  />
                ) : (
                  "👤"
                )}{" "}
                {user.name.split(" ")[0]}
              </Link>
              <ThemeToggle />
              <form action={logoutAction}>
                <button className="btn btn-ghost btn-sm" type="submit">
                  Sair
                </button>
              </form>
            </>
          ) : (
            <>
              <ThemeToggle />
              <Link href="/entrar" className="btn btn-ghost btn-sm">
                Entrar
              </Link>
              <Link href="/cadastro" className="btn btn-primary btn-sm">
                Criar conta grátis
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
