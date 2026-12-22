
import React, { useEffect, useRef, useState } from "react";

export default function PingPong() {
  const canvasRef = useRef(null);
  const [score, setScore] = useState({ player: 0, ai: 0 });
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");

    const W = 800;
    const H = 450;

    let player = { x: 20, y: 180, w: 12, h: 90 };
    let ai = { x: 768, y: 180, w: 12, h: 90 };
    let ball = { x: 400, y: 225, r: 9, vx: 5, vy: 3 };

    let keys = {};
    let animation;
    let running = true;
    let playerScore = 0;
    let aiScore = 0;

    const resetBall = (direction) => {
      ball.x = W / 2;
      ball.y = H / 2;
      ball.vx = 5 * direction;
      ball.vy = (Math.random() - 0.5) * 7;
    };

    const keyDown = (e) => {
      keys[e.key.toLowerCase()] = true;
    };

    const keyUp = (e) => {
      keys[e.key.toLowerCase()] = false;
    };

    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);

    function draw() {
      if (!running) return;

      ctx.fillStyle = "#07111f";
      ctx.fillRect(0, 0, W, H);

      // Center line
      ctx.setLineDash([10, 12]);
      ctx.strokeStyle = "#334155";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(W / 2, 0);
      ctx.lineTo(W / 2, H);
      ctx.stroke();
      ctx.setLineDash([]);

      // Player movement
      if (keys["w"] || keys["arrowup"]) player.y -= 7;
      if (keys["s"] || keys["arrowdown"]) player.y += 7;

      player.y = Math.max(0, Math.min(H - player.h, player.y));

      // AI movement
      const aiCenter = ai.y + ai.h / 2;
      if (aiCenter < ball.y - 10) ai.y += 4.5;
      if (aiCenter > ball.y + 10) ai.y -= 4.5;

      ai.y = Math.max(0, Math.min(H - ai.h, ai.y));

      // Ball movement
      ball.x += ball.vx;
      ball.y += ball.vy;

      // Top and bottom collision
      if (ball.y - ball.r <= 0 || ball.y + ball.r >= H) {
        ball.vy *= -1;
      }

      // Player collision
      if (
        ball.vx < 0 &&
        ball.x - ball.r <= player.x + player.w &&
        ball.x > player.x &&
        ball.y >= player.y &&
        ball.y <= player.y + player.h
      ) {
        ball.vx = Math.abs(ball.vx) + 0.3;
        ball.vy += ((ball.y - (player.y + player.h / 2)) / 45);
      }

      // AI collision
      if (
        ball.vx > 0 &&
        ball.x + ball.r >= ai.x &&
        ball.x < ai.x + ai.w &&
        ball.y >= ai.y &&
        ball.y <= ai.y + ai.h
      ) {
        ball.vx = -Math.abs(ball.vx) - 0.3;
        ball.vy += ((ball.y - (ai.y + ai.h / 2)) / 45);
      }

      // Scoring
      if (ball.x < 0) {
        aiScore++;
        setScore({ player: playerScore, ai: aiScore });
        resetBall(-1);
      }

      if (ball.x > W) {
        playerScore++;
        setScore({ player: playerScore, ai: aiScore });
        resetBall(1);
      }

      // Draw paddles
      ctx.fillStyle = "#38bdf8";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 15;
      ctx.fillRect(player.x, player.y, player.w, player.h);

      ctx.fillStyle = "#f472b6";
      ctx.shadowColor = "#f472b6";
      ctx.fillRect(ai.x, ai.y, ai.w, ai.h);

      // Draw ball
      ctx.fillStyle = "#ffffff";
      ctx.shadowColor = "#ffffff";
      ctx.beginPath();
      ctx.arc(ball.x, ball.y, ball.r, 0, Math.PI * 2);
      ctx.fill();

      ctx.shadowBlur = 0;

      animation = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      running = false;
      cancelAnimationFrame(animation);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, []);

  const restart = () => {
    setScore({ player: 0, ai: 0 });
    setStarted((v) => !v);
  };

  return (
    <div style={{
      minHeight: "100vh",
      background: "#020617",
      color: "white",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: "Arial",
      padding: 20
    }}>
      <h1 style={{ color: "#38bdf8", fontSize: 36 }}>
        🏓 PING PONG
      </h1>

      <div style={{
        display: "flex",
        gap: 60,
        fontSize: 26,
        fontWeight: "bold",
        marginBottom: 20
      }}>
        <span style={{ color: "#38bdf8" }}>
          YOU: {score.player}
        </span>
        <span style={{ color: "#f472b6" }}>
          AI: {score.ai}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={800}
        height={450}
        style={{
          width: "100%",
          maxWidth: 800,
          border: "2px solid #334155",
          borderRadius: 12,
          boxShadow: "0 0 30px #0ea5e955"
        }}
      />

      <p style={{ color: "#94a3b8", marginTop: 20 }}>
        ⬆ W / Arrow Up — yuqoriga
      </p>
      <p style={{ color: "#94a3b8", marginTop: 0 }}>
        ⬇ S / Arrow Down — pastga
      </p>

      <button
        onClick={() => window.location.reload()}
        style={{
          marginTop: 20,
          padding: "13px 35px",
          background: "#0ea5e9",
          color: "white",
          border: "none",
          borderRadius: 10,
          fontSize: 17,
          fontWeight: "bold",
          cursor: "pointer"
        }}
      >
        🔄 Restart
      </button>
    </div>
  );
}
