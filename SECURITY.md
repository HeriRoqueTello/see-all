# Política de seguridad

🌐 **Español** · [English](#english) · [Português](#português)

## Versiones con soporte

Solo la última versión publicada en [Releases](https://github.com/HeriRoqueTello/see-all/releases/latest) recibe correcciones de seguridad. La app se actualiza sola desde **Ajustes → Actualizaciones**.

## Cómo reportar una vulnerabilidad

**No abras un issue público.** Usa el reporte privado de GitHub:

1. Entra a la pestaña [**Security**](https://github.com/HeriRoqueTello/see-all/security) del repositorio.
2. Presiona **Report a vulnerability**.
3. Describe el problema, cómo reproducirlo y qué impacto tiene.

Respondo en un plazo de 7 días. Cuando haya una corrección se publica una versión nueva y se menciona el reporte (con tu permiso).

## Qué cuida la app

- **Nada se borra de forma permanente**: todo va a la Papelera. La única excepción es "Vaciar Papelera", que pide confirmación.
- **Actualizaciones firmadas**: la app solo instala versiones firmadas con la clave del proyecto. La clave privada nunca está en el repositorio.
- **Sin servidores ni telemetría**: el escaneo, el índice y los ajustes se guardan solo en tu equipo (`%APPDATA%\com.seeall.app`). La app solo se conecta a GitHub para buscar actualizaciones.
- **Desinstalar programas**: la interfaz solo envía el identificador del programa; el comando se lee del registro de Windows, así no se puede pedir ejecutar algo arbitrario.

---

## English

Only the latest release gets security fixes. **Don't open a public issue**: use the private report in the [Security](https://github.com/HeriRoqueTello/see-all/security) tab (**Report a vulnerability**). I reply within 7 days. Nothing is permanently deleted (everything goes to the Recycle Bin), updates are signed, and there's no server or telemetry: data stays on your computer and the app only contacts GitHub to check for updates.

## Português

Só a última versão recebe correções de segurança. **Não abra uma issue pública**: use o reporte privado na aba [Security](https://github.com/HeriRoqueTello/see-all/security) (**Report a vulnerability**). Respondo em até 7 dias. Nada é apagado de forma permanente (tudo vai para a Lixeira), as atualizações são assinadas e não há servidor nem telemetria: os dados ficam no seu computador e o app só contata o GitHub para buscar atualizações.
