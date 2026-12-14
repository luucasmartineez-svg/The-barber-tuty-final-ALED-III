import { Component, inject } from "@angular/core";
import { RouterLink } from "@angular/router";
import { AuthService } from "../../core/services/auth.service";
@Component({
  selector: "app-inicio",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./inicio.component.html",
  styleUrls: ["./inicio.component.css"],
})
export class InicioComponent {
  readonly auth = inject(AuthService);
  readonly direccion = "Lynch 984, Bernal Oeste, Buenos Aires, Argentina";
  readonly comoLlegar = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(this.direccion);
}
